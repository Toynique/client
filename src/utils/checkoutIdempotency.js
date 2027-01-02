function stableValue(value) {
    if (Array.isArray(value)) return value.map(stableValue);
    if (!value || typeof value !== 'object') return value;
    return Object.keys(value).sort().reduce((result, key) => {
        result[key] = stableValue(value[key]);
        return result;
    }, {});
}

function fingerprintCheckout(payload) {
    const canonical = {
        userId: payload.userId ? String(payload.userId) : null,
        paymentType: payload.paymentType,
        product: [...(payload.product || [])]
            .map(item => ({
                productId: String(item.productId),
                productQuantity: Number(item.productQuantity),
                price: Number(item.price)
            }))
            .sort((a, b) => a.productId.localeCompare(b.productId)),
        couponCode: payload.couponCode,
        useCredits: payload.useCredits,
        address: stableValue(payload.address || {})
    };
    return JSON.stringify(stableValue(canonical));
}

function createAttemptKey() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    if (globalThis.crypto?.getRandomValues) {
        const bytes = new Uint8Array(16);
        globalThis.crypto.getRandomValues(bytes);
        return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    }
    throw new Error('Secure checkout is unavailable in this browser. Please update your browser and try again.');
}

/**
 * Persist one key per checkout surface and payload in the current browser tab.
 * Retries after a timeout or reload reuse the same key; a changed cart, address
 * or payment type gets a fresh key. Clear only after a confirmed response.
 */
export function getCheckoutIdempotencyKey(payload, scope = 'default') {
    const storageKey = `toynique:checkout-attempt:${scope}`;
    const fingerprint = fingerprintCheckout(payload);
    try {
        const stored = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
        if (stored?.fingerprint === fingerprint && typeof stored.key === 'string') {
            return stored.key;
        }
        const key = createAttemptKey();
        sessionStorage.setItem(storageKey, JSON.stringify({ key, fingerprint }));
        return key;
    } catch (error) {
        if (error?.message?.startsWith('Secure checkout')) throw error;
        throw new Error('Your checkout attempt could not be saved securely. Please enable browser storage and try again.');
    }
}

export function clearCheckoutIdempotencyKey(key, scope = 'default') {
    const storageKey = `toynique:checkout-attempt:${scope}`;
    try {
        const stored = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
        if (stored?.key === key) sessionStorage.removeItem(storageKey);
    } catch (error) {
        console.error('Could not clear completed checkout attempt:', error?.message || 'unknown error');
    }
}

const CHECKOUT_SCOPES = ['cart', 'quickbuy', 'guest-main', 'guest-cod'];

export function associateCheckoutIdempotencyKey(key, scope, orderId) {
    const storageKey = `toynique:checkout-attempt:${scope}`;
    try {
        const stored = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
        if (stored?.key === key) {
            sessionStorage.setItem(storageKey, JSON.stringify({
                ...stored,
                orderId: String(orderId)
            }));
        }
    } catch (error) {
        console.error('Could not associate checkout attempt with order:', error?.message || 'unknown error');
    }
}

export function clearCheckoutIdempotencyKeyForOrder(orderId) {
    const expectedOrderId = String(orderId);
    for (const scope of CHECKOUT_SCOPES) {
        const storageKey = `toynique:checkout-attempt:${scope}`;
        try {
            const stored = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
            if (stored?.orderId === expectedOrderId) sessionStorage.removeItem(storageKey);
        } catch (error) {
            console.error('Could not clear completed checkout attempt:', error?.message || 'unknown error');
        }
    }
}

import { Url } from '../url/url.js';

let loading;
const active = new Map();

function loadCheckout() {
    if (window.Razorpay) return Promise.resolve();
    if (!loading) {
        loading = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            const fail = () => {
                clearTimeout(timer);
                script.remove();
                reject(new Error('Payment window unavailable. Please retry this checkout.'));
            };
            const timer = setTimeout(fail, 15000);
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => {
                clearTimeout(timer);
                if (window.Razorpay) resolve();
                else fail();
            };
            script.onerror = fail;
            document.head.appendChild(script);
        }).catch(error => { loading = undefined; throw error; });
    }
    return loading;
}

// Razorpay's full-page checkout: the customer leaves for its page and is sent back by our server.
export function hostedFields({ razorpay, orderID }, site, path) {
    const query = 'from=' + encodeURIComponent(site);
    return {
        key_id: razorpay.keyId, order_id: razorpay.id, amount: razorpay.amount, currency: 'INR',
        name: 'Toynique™ Toys',
        'prefill[name]': razorpay.hosted.name, 'prefill[email]': razorpay.hosted.email, 'prefill[contact]': razorpay.hosted.contact,
        callback_url: `${Url}/api/order/razorpay/return/${orderID}?${query}`,
        cancel_url: `${Url}/api/order/razorpay/cancel?${query}&back=${encodeURIComponent(path)}`
    };
}

function goToRazorpay(data) {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = 'https://api.razorpay.com/v1/checkout/embedded';
    for (const [name, value] of Object.entries(hostedFields(data, window.location.origin, window.location.pathname))) {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = name;
        input.value = value;
        form.appendChild(input);
    }
    document.body.appendChild(form);
    // Settles only if the browser restores this page with Back; otherwise the page is gone.
    const left = new Promise(resolve => window.addEventListener('pageshow', () => { form.remove(); resolve('closed'); }, { once: true }));
    form.submit();
    return left;
}

export function payOnline(data, displayedTotal, verify) {
    const { razorpay, orderID } = data;
    if (!Number.isSafeInteger(orderID) || !/^order_[a-zA-Z0-9]+$/.test(razorpay?.id) ||
        !/^rzp_(live|test)_\w+$/.test(razorpay?.keyId) || razorpay.currency !== 'INR' ||
        !Number.isSafeInteger(razorpay.amount) || razorpay.amount <= 0 ||
        razorpay.amount !== Math.round(Number(displayedTotal) * 100)) {
        throw new Error('Payment details have changed. Refresh the order before paying.');
    }
    if (active.has(orderID)) return active.get(orderID);
    if (razorpay.hosted) {
        const leaving = goToRazorpay(data).finally(() => active.delete(orderID));
        active.set(orderID, leaving);
        return leaving;
    }
    const payment = loadCheckout().then(() => new Promise((resolve) => {
        let finished = false;
        const checkout = new window.Razorpay({
            key: razorpay.keyId, amount: razorpay.amount, currency: 'INR',
            name: 'Toynique™ Toys', order_id: razorpay.id,
            modal: { ondismiss() {
                if (finished) return;
                finished = true;
                resolve('closed');
            } },
            async handler(result) {
                if (finished) return;
                finished = true;
                try {
                    const response = await verify(result);
                    resolve(response.data?.status === 'paid' && response.data.orderID === orderID ? 'paid' : 'pending');
                } catch {
                    resolve('pending');
                }
            }
        });
        checkout.open();
    })).finally(() => active.delete(orderID));
    active.set(orderID, payment);
    return payment;
}

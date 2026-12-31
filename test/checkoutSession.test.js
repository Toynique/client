import test from 'node:test';
import assert from 'node:assert/strict';
import { checkoutPath, recoverSession } from '../src/utils/checkoutSession.js';
const api = 'https://api.example.test';
const product = '/quick-buy/66e580088a0464bc5117deb9';
function attempt(route, path = product, sent = 'old', status = 401) {
  const values = new Map([['usertoken','old'],['userdata','customer'],['cartProducts','cart'],['guestUser','guest']]);
  const storage = { getItem: k => values.get(k), removeItem: k => values.delete(k) };
  const error = {response:{ status },config:{url:new URL(route,api).href,headers:{Authorization:'Bearer '+sent}}};
  const next = recoverSession(error,api,{origin:'https://shop.example.test',pathname:path},storage);
  return {values,next};
}
test('expired address, order and profile sessions return to the same product and keep the cart',()=>{
  for(const route of ['/api/address','/api/order','/user/profile','/cart/1']){
    const {next,values}=attempt(route);
    assert.equal(next,'/login?returnTo='+encodeURIComponent(product)+'&expired=1');
    assert.deepEqual([...values.keys()],['cartProducts']);
  }
});
test('do not resend a payment after expiry during verification',()=>{
  assert.equal(attempt('/api/order/razorpay/verify/123').next,'/login?returnTo=%2Forder-confirmed%2F123&expired=1');
});
test('ignore stale responses, login errors, foreign hosts and non-authentication failures',()=>{
  for(const result of [attempt('/user/login'),attempt('/api/order',product,'new'),attempt('https://external.test/api/order'),attempt('/api/order',product,'old',409)]){
    assert.equal(result.next,undefined);
    assert.equal(result.values.get('usertoken'),'old');
  }
});
test('protect return destinations and avoid looping on login',()=>{
  for(const path of ['//bad.test','/\\bad.test','/cart?redirect=bad','/quick-buy/a','/login',null])assert.equal(checkoutPath(path),'');
  assert.equal(attempt('/user/profile','/login').next,undefined);
  assert.equal(attempt('/api/address','/checkout').next,'/checkout?expired=1');
});

test('a cached guest with no token must verify and cannot load addresses', async () => {
  const { restoreGuestSession } = await import('../src/utils/checkoutSession.js');
  const storage = { getItem: key => key === 'guestUser' ? '{"_id":"stale"}' : null };
  assert.equal(await restoreGuestSession(storage, () => assert.fail()), null);
});
test('only the current server profile opens guest checkout', async () => {
  const { restoreGuestSession } = await import('../src/utils/checkoutSession.js');
  let token = 'current';
  const storage = { getItem: () => token };
  assert.deepEqual(await restoreGuestSession(storage, async () => ({_id:'real'})),
    {token, profile:{_id:'real'}});
  assert.equal(await restoreGuestSession(storage, async () => null), null);
  assert.equal(await restoreGuestSession(storage, async () => {
    token = null;
    return {_id:'real'};
  }), null);
});
test('expiry on guest checkout keeps only a valid product selection', async () => {
  const { guestReturn } = await import('../src/utils/checkoutSession.js');
  const id = product.split('/').pop();
  assert.equal(guestReturn('?productId='+id+'&next=anything'), '/checkout?expired=1&productId='+id);
  assert.equal(guestReturn('?productId=bad'), '/checkout?expired=1');
});

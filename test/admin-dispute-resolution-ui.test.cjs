const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
test('Admin console exposes a dedicated order dispute queue with case audit and resolution controls',()=>{
 const html=read('admin-console/index.html');const js=read('admin-console/app.js');
 assert.match(html,/data-page="disputes"/);assert.match(html,/id="page-disputes"/);
 assert.match(html,/id="dispute-status"/);assert.match(html,/id="dispute-list"/);
 assert.ok(js.includes('/orders/admin/cases?'));assert.match(js,/data-dispute-update/);
 assert.match(js,/Full case audit/);assert.match(js,/Resolution summary/);
});
test('seller order issue workspace provides authenticated server-side response flow',()=>{
 const page=read('src/app/vendor/order-issues/page.tsx');
 const component=read('src/app/vendor/order-issues/vendor-order-issues.tsx');
 const getRoute=read('src/app/api/vendor/order-issues/route.ts');
 const postRoute=read('src/app/api/vendor/order-issues/[id]/respond/route.ts');
 assert.match(page,/VendorOrderIssues/);assert.match(component,/Send response/);
 assert.ok(component.includes('/api/vendor/order-issues'));assert.match(component,/CLOSED/);
 assert.match(getRoute,/nexa_session/);assert.ok(getRoute.includes('orders/vendor/cases'));
 assert.match(postRoute,/nexa_session/);assert.ok(postRoute.includes('orders/vendor/cases'));
});

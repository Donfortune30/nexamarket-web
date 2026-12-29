(() => {
  const API = (window.NEXAMARKET_API_BASE || 'https://nexamarket-api.onrender.com/api/v1').replace(/\/$/, '');
  const $ = (id) => document.getElementById(id);
  let token = sessionStorage.getItem('nexa_admin_token') || '';
  let refreshToken = sessionStorage.getItem('nexa_admin_refresh') || '';
  let currentUser = null;
  let adminMfaChallenge = '';
  let adminMfaEnrollment = false;
  let pendingMfaSession = null;
  let vendors = [];
  let vendorPage = 1;
  let vendorPages = 1;
  let vendorSearchTimer;
  let vendorRequestSequence = 0;
  let businessVerifications = [];
  let businessVerificationPage = 1;
  let businessVerificationPages = 1;
  let customers = [];
  let customerPage = 1;
  let customerPages = 1;
  let products = [];
  let importSources = [];
  let importedProducts = [];
  let productCategories = [];
  let productVendors = [];
  let productOptionsLoaded = false;
  let reviews = [];
  let reviewPage = 1;
  let reviewPages = 1;
  let reviewSearchTimer;
  let productQuestions = [];
  let productQuestionPage = 1;
  let productQuestionPages = 1;
  let productQuestionSearchTimer;
  let productPage = 1;
  let productPages = 1;
  let supportTickets = [];
  let supportPage = 1;
  let supportPages = 1;
  let newsletterSubscriptions = [];
  let newsletterPage = 1;
  let newsletterPages = 1;
  let newsletterSearchTimer;
  let orders = [];
  let orderPage = 1;
  let orderPages = 1;
  let orderSearchTimer;
  let orderRequestSequence = 0;
  let disputePage = 1;
  let disputePages = 1;
  let disputeSearchTimer;
  let inventoryReconciliationRequest = 0;
  let inventoryReconciliationPage = 1;
  let inventoryReconciliationPages = 1;
  let noticeTimer;
  let storeSettings = null;
  let manualPayments = [];
  let refundRequests = [];
  let pendingManualConfirmId = null;
  let shippingRates = [];
  let editingShippingRateId = null;
  let ledgerPage = 1;
  let ledgerPages = 1;
  let ledgerEntries = [];
  let ledgerTotals = [];
  let payoutRequests = [];
  let paystackLiveEnabled = false;
  let agreementPage = 1;
  let agreementPages = 1;
  let analyticsData = null;

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const money = (value) => new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:2}).format(Number(value || 0));
  const date = (value) => value ? new Date(value).toLocaleString('en-NG',{dateStyle:'medium',timeStyle:'short'}) : '—';
  const localDateTime = (value) => { const parsed=new Date(value);parsed.setMinutes(parsed.getMinutes()-parsed.getTimezoneOffset());return parsed.toISOString().slice(0,16); };
  const statusClass = (status) => 'status-' + String(status || '').toLowerCase();
  const authHeaders = () => ({Authorization:'Bearer '+token,'Content-Type':'application/json'});
  async function api(path, options={}) {
    let response = await fetch(API + path, {...options, headers:{...authHeaders(),...(options.headers || {})}});
    if (response.status === 401 && refreshToken) {
      try {
        const rotated = await fetch(API + '/auth/refresh', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refreshToken})});
        const session = await rotated.json().catch(()=>({}));
        if (rotated.status === 401) {
          signOut('Your administrator session has expired. Please sign in again.');
          throw new Error('Session expired.');
        }
        if (!rotated.ok || !session.accessToken || !session.refreshToken) {
          throw new Error('Unable to refresh your administrator session right now. Your session has been preserved; retry shortly.');
        }
        token=session.accessToken; refreshToken=session.refreshToken;
        sessionStorage.setItem('nexa_admin_token',token);sessionStorage.setItem('nexa_admin_refresh',refreshToken);
        response = await fetch(API + path, {...options, headers:{...authHeaders(),...(options.headers || {})}});
      } catch(error) {
        if(error instanceof Error && error.message==='Session expired.') throw error;
        throw new Error('Unable to refresh your administrator session right now. Your session has been preserved; retry shortly.');
      }
    }
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) { signOut('Your administrator session has expired. Please sign in again.'); throw new Error('Session expired.'); }
    if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(', ') : (data.message || 'The request could not be completed.'));
    return data;
  }
  function showMessage(message, isError=false) {
    const el=$('global-message'); el.textContent=message; el.classList.toggle('error',isError); el.hidden=false;
    clearTimeout(noticeTimer); noticeTimer=setTimeout(()=>{el.hidden=true;},5500);
  }
  function signOut(message='') {
    if(token) fetch(API + '/auth/logout',{method:'POST',headers:{Authorization:'Bearer '+token}}).catch(()=>{});
    sessionStorage.removeItem('nexa_admin_token'); sessionStorage.removeItem('nexa_admin_refresh'); token=''; refreshToken=''; currentUser=null;
    $('app-view').hidden=true; $('login-view').hidden=false;
    $('mfa-view').hidden=true; $('login-form').hidden=false; $('toggle-setup').hidden=false; adminMfaChallenge=''; adminMfaEnrollment=false; pendingMfaSession=null;
    if(message){$('login-error').textContent=message;$('login-error').hidden=false;}
  }
  function openApp(user) {
    currentUser=user;
    $('login-view').hidden=true; $('app-view').hidden=false;
    const fullName=[user.firstName,user.lastName].filter(Boolean).join(' ') || 'Administrator';
    $('user-name').textContent=fullName; $('welcome-name').textContent=user.firstName || 'Administrator';
    $('user-avatar').textContent=(user.firstName || 'A').slice(0,1).toUpperCase();$('account-menu-avatar').textContent=(user.firstName || 'A').slice(0,1).toUpperCase();$('account-menu-name').textContent=fullName;
    applyAppearance();
    $('year').textContent=new Date().getFullYear();
    navigate('overview'); loadOverview();
  }
  function navigate(page) {
    if(!['overview','analytics','launch-readiness','disputes','returns','fulfilment','vendors','business-verifications','customers','products','product-imports','categories','reviews','orders','payments','payouts','ledger','support','support-contacts','newsletter','store-settings','agreements','shipping-rates','merchandising','admin-profile','admin-edit-profile','admin-password','admin-security','admin-appearance','environment-variables','nexamail','loyalty-rewards','coupons','carrier-settings'].includes(page)) page='overview';
    document.querySelectorAll('.page-section').forEach(section=>section.hidden=section.id!=='page-'+page);
    document.querySelectorAll('.nav-link').forEach(button=>button.classList.toggle('active',button.dataset.page===page));
    const activeGroups={
      catalog:['products','product-imports','categories','reviews'],
      vendors:['vendors','business-verifications'],
      orders:['orders','fulfilment','disputes','returns'],
      payment:['payments','payouts','ledger'],
      support:['support','support-contacts'],
      growth:['newsletter','agreements','store-settings','shipping-rates','merchandising','environment-variables','nexamail','loyalty-rewards','coupons','carrier-settings']
    };
    const activeGroup=navGroups.find(group=>activeGroups[group.name].includes(page));
    closeAllNavGroups(activeGroup);
    if(activeGroup){activeGroup.menu.hidden=false;activeGroup.toggle.setAttribute('aria-expanded','true');activeGroup.toggle.classList.add('is-active');}
    $('page-title').textContent=page==='overview'?'Platform overview':page==='analytics'?'Analytics & reports':page==='launch-readiness'?'Marketplace launch readiness':page==='disputes'?'Order disputes':page==='returns'?'Returns & exchanges':page==='fulfilment'?'Fulfilment monitoring':page==='vendors'?'Vendor management':page==='business-verifications'?'Business verification':page==='customers'?'Customer accounts':page==='products'?'Product catalogue':page==='product-imports'?'Product sources & auto-import':page==='categories'?'Categories & subcategories':page==='reviews'?'Product reviews':page==='support'?'Support inbox':page==='support-contacts'?'Support contact settings':page==='newsletter'?'Newsletter subscriptions':page==='store-settings'?'Storefront settings':page==='agreements'?'Agreement acceptance audit':page==='shipping-rates'?'Shipping zones & rates':page==='merchandising'?'Merchandising campaigns':page==='environment-variables'?'Environment variables':page==='nexamail'?'NexaMail management':page==='loyalty-rewards'?'Loyalty & referral rewards':page==='coupons'?'Coupons & discount codes':page==='carrier-settings'?'Carrier integration':page==='admin-profile'?'Admin profile settings':page==='admin-edit-profile'?'Edit / update profile':page==='admin-password'?'Reset / change admin password':page==='admin-security'?'Admin settings & security':page==='admin-appearance'?'Appearance settings':page==='payments'?'Manual payment verification':page==='payouts'?'Seller payout requests':page==='ledger'?'Financial ledger':'Order oversight';
    $('sidebar').classList.remove('open');
    if(page==='analytics') loadAnalyticsReports();
    if(page==='launch-readiness') loadLaunchReadiness();
    if(page==='disputes') {disputePage=1;loadDisputes();}
    if(page==='returns') loadAdminReturns();
    if(page==='fulfilment') loadAdminFulfilment();
    if(page==='vendors') loadVendors();
    if(page==='business-verifications') {businessVerificationPage=1;loadBusinessVerifications();}
    if(page==='customers') {customerPage=1;loadCustomers();}
    if(page==='products') {productPage=1;loadProducts();}
    if(page==='product-imports') loadProductImports();
    if(page==='categories') loadCategories();
    if(page==='reviews') {reviewPage=1;loadReviews();productQuestionPage=1;loadAdminProductQuestions();}
    if(page==='orders') {orderPage=1;loadOrders();loadInventoryReconciliation();}
    if(page==='payments') {loadManualPayments();loadStalePaystackPayments();loadSettlementReconciliation();loadRefundRequests();}
    if(page==='payouts') loadPayoutRequests();
    if(page==='ledger') {ledgerPage=1;loadAdminLedger();}
    if(page==='support') {supportPage=1;loadSupport();}
    if(page==='support-contacts') loadSupportContactSettings();
    if(page==='newsletter') {newsletterPage=1;loadNewsletter();}
    if(page==='store-settings') loadStoreSettings();
    if(page==='agreements') {agreementPage=1;loadAgreementAcceptances();}
    if(page==='shipping-rates') loadShippingRates();
    if(page==='merchandising') loadMerchandising();
    if(page==='environment-variables') loadRenderEnvironmentManager();
    if(page==='nexamail') loadNexaMailAdmin();
    if(page==='loyalty-rewards') loadRewardsProgram();
    if(page==='coupons') loadCoupons();
    if(page==='carrier-settings') {loadSendboxCarrierSettings();loadShipbubbleCarrierSettings();}
    if(['admin-profile','admin-edit-profile','admin-password','admin-security','admin-appearance'].includes(page)) loadAdminProfile();
  }

  async function activateAdminSession(session) {
    // MFA verification already returns the authenticated user and fresh session.
    // Reuse that verified identity instead of waiting for another /auth/me request.
    const user = session?.user;
    if (!session?.accessToken || !session?.refreshToken || user?.role !== 'ADMIN') {
      throw new Error('Administrator permission could not be verified.');
    }
    token=session.accessToken; refreshToken=session.refreshToken;
    sessionStorage.setItem('nexa_admin_token',token); sessionStorage.setItem('nexa_admin_refresh',refreshToken);
    openApp(user);
  }
  async function showAdminMfa(data) {
    adminMfaChallenge=data.challengeToken;
    adminMfaEnrollment=data.enrollmentRequired===true;
    $('login-form').hidden=true; $('toggle-setup').hidden=true; $('setup-form').hidden=true;
    $('mfa-view').hidden=false;
    $('mfa-error').hidden=true;
    $('mfa-recovery-panel').hidden=true;
    $('mfa-code-form').hidden=false;
    $('mfa-secret-panel').hidden=!adminMfaEnrollment;
    $('mfa-title').textContent=adminMfaEnrollment?'Secure your administrator account':'Two-step administrator verification';
    $('mfa-description').textContent=adminMfaEnrollment?'Register an authenticator app, then enter its six-digit code to finish setup.':'Enter the six-digit code from your authenticator app, or use one unused recovery code.';
    if(adminMfaEnrollment) {
      const response=await fetch(API+'/auth/admin-mfa/enrollment/start',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({challengeToken:adminMfaChallenge})});
      const setup=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(setup.message||'MFA enrollment could not be started.');
      $('mfa-secret').textContent=setup.manualEntryKey;
      $('mfa-expiry').textContent='Enrollment expires '+new Date(setup.expiresAt).toLocaleTimeString();
    }
    $('mfa-code').value='';
    $('mfa-code').focus();
  }
  async function submitAdminMfa(event) {
    event.preventDefault(); $('mfa-error').hidden=true;
    const button=$('mfa-submit'); button.disabled=true; button.textContent='Verifying…';
    try {
      const code=$('mfa-code').value.trim().toUpperCase();
      const endpoint=adminMfaEnrollment?'/auth/admin-mfa/enrollment/confirm':'/auth/admin-mfa/verify';
      const response=await fetch(API+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({challengeToken:adminMfaChallenge,code})});
      const result=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(Array.isArray(result.message)?result.message.join(', '):(result.message||'The verification code was rejected.'));
      if(adminMfaEnrollment) {
        pendingMfaSession=result;
        $('mfa-code-form').hidden=true;
        $('mfa-recovery-list').textContent=result.recoveryCodes.join('\n');
        $('mfa-recovery-panel').hidden=false;
        $('mfa-title').textContent='Save your recovery codes';
        $('mfa-description').textContent='These one-time recovery codes are shown only once. Store them somewhere secure before continuing.';
      } else {
        await activateAdminSession(result);
      }
    } catch(error) {
      $('mfa-error').textContent=error.message||'Administrator verification failed.';
      $('mfa-error').hidden=false;
    } finally {button.disabled=false;button.textContent='Verify and continue';}
  }

  async function login(event) {
    event.preventDefault(); $('login-error').hidden=true;
    const button=$('login-button'); button.disabled=true; button.textContent='Verifying access…';
    try {
      const payload={email:$('email').value.trim(),password:$('password').value};
      const response=await fetch(API+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const data=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(data.message || 'Email or password is incorrect.');
      if(data.user?.role!=='ADMIN') throw new Error('This account is not authorised for administrator access.');
      if(data.mfaRequired===true) { await showAdminMfa(data); return; }
      throw new Error('Administrator MFA challenge was not issued. Please contact platform support.');
    } catch(error) {
      sessionStorage.removeItem('nexa_admin_token');sessionStorage.removeItem('nexa_admin_refresh');token='';refreshToken='';
      if(!$('mfa-view').hidden){$('mfa-error').textContent=error.message||'Unable to complete administrator verification.';$('mfa-error').hidden=false;}else{$('login-error').textContent=error.message || 'Unable to sign in.';$('login-error').hidden=false;}
    } finally {button.disabled=false;button.innerHTML='Sign in securely <span>→</span>';}
  }
  async function bootstrapAdmin(event) {
    event.preventDefault();
    $('setup-error').hidden=true; $('setup-success').hidden=true;
    const button=$('setup-button'); button.disabled=true; button.textContent='Verifying one-time setup…';
    try {
      const email=$('setup-email').value.trim();
      const password=$('setup-password').value;
      const secret=$('setup-secret').value;
      if(secret.length<32) throw new Error('The administrator setup secret must contain at least 32 characters.');
      const loginResponse=await fetch(API+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
      const loginData=await loginResponse.json().catch(()=>({}));
      if(!loginResponse.ok) throw new Error(loginData.message || 'The account credentials could not be verified.');
      if(loginData.user?.role!=='CUSTOMER') throw new Error('First-time setup requires an existing customer account. If an administrator is already configured, sign in above.');
      const response=await fetch(API+'/auth/bootstrap-admin',{
        method:'POST',
        headers:{'Authorization':'Bearer '+loginData.accessToken,'Content-Type':'application/json','x-admin-bootstrap-secret':secret},
        body:'{}'
      });
      const result=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(Array.isArray(result.message)?result.message.join(', '):(result.message||'Administrator setup could not be completed.'));
      $('setup-form').reset();
      $('setup-secret').value=''; $('setup-password').value='';
      $('setup-success').textContent='The first administrator account is now enabled. Close this setup panel and sign in above with the same account.';
      $('setup-success').hidden=false;
      $('setup-form').querySelectorAll('input').forEach(input=>input.disabled=true);
      button.hidden=true;
    } catch(error) {
      $('setup-error').textContent=error.message || 'Administrator setup could not be completed.';
      $('setup-error').hidden=false;
    } finally {button.disabled=false;if(!button.hidden)button.textContent='Enable first administrator';}
  }
  async function restoreSession() {
    $('year').textContent=new Date().getFullYear();
    if(!token) return;
    try {
      const response=await fetch(API+'/auth/me',{headers:authHeaders(),cache:'no-store'});
      if(response.status===401||response.status===403) {
        signOut('Your administrator session has expired or is no longer authorised. Please sign in again.');
        return;
      }
      if(!response.ok) {
        $('login-error').textContent='We could not verify your administrator session because the service is temporarily unavailable. Your session has been retained; please retry.';
        $('login-error').hidden=false;
        return;
      }
      const me=await response.json().catch(()=>null);
      if(!me||me.role!=='ADMIN') {
        signOut('Administrator permission could not be verified. Please sign in again.');
        return;
      }
      openApp(me);
    } catch {
      $('login-error').textContent='Unable to reach NexaMarket securely. Check your connection and retry; your administrator session has been retained.';
      $('login-error').hidden=false;
    }
  }
  async function loadOverview() {
    try {
      const [pending,approved,rejected,orders,customerSummary]=await Promise.all([
        api('/vendors/admin/applications?status=PENDING'),
        api('/vendors/admin/applications?status=APPROVED'),
        api('/vendors/admin/applications?status=REJECTED'),
        api('/orders/admin?status=ALL'),
        api('/users/admin/customers/summary').catch(()=>({total:0}))
      ]);
      $('metric-pending').textContent=pending.total ?? pending.items?.length ?? 0;
      $('metric-approved').textContent=approved.total ?? approved.items?.length ?? 0;
      $('metric-rejected').textContent=rejected.total ?? rejected.items?.length ?? 0;
      $('metric-orders').textContent=orders.total ?? orders.items?.length ?? 0;
      $('metric-customers').textContent=customerSummary.total ?? 0;
      $('metric-sellers').textContent=customerSummary.sellersTotal ?? 0;
      $('pending-count').textContent=pending.total ?? pending.items?.length ?? 0;
    } catch(error) { if(error.message!=='Session expired.') showMessage(error.message,true); }
  }

  function analyticsCurrency(value) {
    const currency=($('analytics-currency').value||'NGN').toUpperCase();
    return new Intl.NumberFormat('en-NG',{style:'currency',currency,maximumFractionDigits:2}).format(Number(value||0));
  }
  function analyticsCsvCell(value) {
    const text=String(value??'');
    return '"' + text.replace(/"/g,'""') + '"';
  }
  async function loadAnalyticsReports() {
    const metrics=$('analytics-metrics');
    const trend=$('analytics-trend');
    $('export-analytics').disabled=true;
    metrics.innerHTML='<div class="loading-state">Loading marketplace reports…</div>';
    trend.innerHTML='<div class="loading-state">Loading revenue trend…</div>';
    try {
      if(!$('analytics-from').value||!$('analytics-to').value) {
        const today=new Date();
        const to=today.toISOString().slice(0,10);
        const from=new Date(today.getTime()-29*86400000).toISOString().slice(0,10);
        $('analytics-from').value=from;$('analytics-to').value=to;
      }
      const params=new URLSearchParams({from:$('analytics-from').value,to:$('analytics-to').value,currency:$('analytics-currency').value});
      const report=await api('/admin/reports/summary?'+params.toString());
      analyticsData=report;
      const s=report.summary||{};
      metrics.innerHTML=[
        ['Gross sales',analyticsCurrency(s.grossSales),'Successful paid orders only'],
        ['Net revenue',analyticsCurrency(s.netRevenue),'After completed refunds'],
        ['Paid orders',Number(s.paidOrders||0).toLocaleString(),'Successful payments; cancelled/refunded orders excluded'],
        ['Average order value',analyticsCurrency(s.averageOrderValue),'Gross sales ÷ paid orders'],
        ['Refunds',analyticsCurrency(s.completedRefunds),Number(s.refundCount||0).toLocaleString()+' completed refund(s)'],
        ['All orders',Number(s.totalOrders||0).toLocaleString(),'Orders created in selected period']
      ].map((item,index)=>'<article class="metric-card '+(index===1?'highlight':'')+'"><span>'+escapeHtml(item[0])+'</span><strong>'+escapeHtml(item[1])+'</strong><small>'+escapeHtml(item[2])+'</small></article>').join('');
      const trendRows=report.revenueTrend||[];
      trend.innerHTML=trendRows.length?'<table class="analytics-table"><thead><tr><th>Date (UTC)</th><th>Paid orders</th><th>Gross sales</th></tr></thead><tbody>'+trendRows.map(item=>'<tr><td>'+escapeHtml(item.date)+'</td><td>'+Number(item.orders||0).toLocaleString()+'</td><td>'+escapeHtml(analyticsCurrency(item.sales))+'</td></tr>').join('')+'</tbody></table>':'<div class="empty-state">No successful paid orders in this date range.</div>';
      const orderStatuses=report.ordersByStatus||{};
      const statusLabels=['PENDING','PAID','PROCESSING','SHIPPED','DELIVERED','CANCELLED','REFUNDED'];
      $('analytics-order-status').innerHTML=statusLabels.map(status=>'<div class="analytics-status-row"><span>'+escapeHtml(status.replaceAll('_',' '))+'</span><strong>'+Number(orderStatuses[status]||0).toLocaleString()+'</strong></div>').join('');
      const payments=report.paymentsByStatus||[];
      $('analytics-payment-status').innerHTML=payments.length?'<table class="analytics-table"><thead><tr><th>Status</th><th>Records</th><th>Amount</th></tr></thead><tbody>'+payments.map(item=>'<tr><td><span class="status-pill '+statusClass(item.status)+'">'+escapeHtml(item.status)+'</span></td><td>'+Number(item.count||0).toLocaleString()+'</td><td>'+escapeHtml(analyticsCurrency(item.amount))+'</td></tr>').join('')+'</tbody></table>':'<div class="empty-state">No payment records in this date range.</div>';
      const vendors=report.vendorPerformance||[];
      $('analytics-vendors').innerHTML=vendors.length?'<table class="analytics-table"><thead><tr><th>Vendor</th><th>Seller credits</th><th>Commission</th></tr></thead><tbody>'+vendors.map(item=>'<tr><td>'+escapeHtml(item.vendorName)+'</td><td>'+escapeHtml(analyticsCurrency(item.sellerCredits))+'</td><td>'+escapeHtml(analyticsCurrency(item.marketplaceCommission))+'</td></tr>').join('')+'</tbody></table>':'<div class="empty-state">No seller ledger entries were posted in this period. This does not imply that no orders were placed.</div>';
      $('analytics-period-note').textContent='Report period: '+$('analytics-from').value+' to '+$('analytics-to').value+' · '+report.currency+' · UTC calendar days · Generated '+date(report.generatedAt);
      $('analytics-definitions').textContent=Object.values(report.definitions||{}).join(' ');
      $('export-analytics').disabled=false;
    } catch(error) {
      analyticsData=null;
      metrics.innerHTML='<div class="empty-state"><strong>Unable to load reports</strong>'+escapeHtml(error.message)+'</div>';
      trend.innerHTML='<div class="empty-state">Report data is unavailable.</div>';
      $('analytics-order-status').innerHTML='';$('analytics-payment-status').innerHTML='';$('analytics-vendors').innerHTML='';
      if(error.message!=='Session expired.')showMessage(error.message,true);
    }
  }
  function exportAnalyticsCsv() {
    if(!analyticsData)return;
    const report=analyticsData, s=report.summary||{};
    const rows=[
      ['NexaMarket analytics report'],['From', $('analytics-from').value],['To',$('analytics-to').value],['Currency',report.currency],[],
      ['Metric','Value'],['Total orders',s.totalOrders],['Payment records',s.totalPaymentRecords],['Paid orders',s.paidOrders],['Gross sales',s.grossSales],['Completed refunds',s.completedRefunds],['Net revenue',s.netRevenue],['Average order value',s.averageOrderValue],['Refund count',s.refundCount],[],
      ['Revenue trend'],['Date (UTC)','Paid orders','Gross sales'],
      ...(report.revenueTrend||[]).map(item=>[item.date,item.orders,item.sales]),[],
      ['Payment status'],['Status','Payment records','Amount'],
      ...(report.paymentsByStatus||[]).map(item=>[item.status,item.count,item.amount]),[],
      ['Vendor ledger performance'],['Vendor','Seller credits','Marketplace commission','Ledger entries'],
      ...(report.vendorPerformance||[]).map(item=>[item.vendorName,item.sellerCredits,item.marketplaceCommission,item.ledgerEntries])
    ];
    const csv=rows.map(row=>row.map(analyticsCsvCell).join(',')).join('\r\n');
    const blob=new Blob(['\\uFEFF'+csv],{type:'text/csv;charset=utf-8;'});
    const url=URL.createObjectURL(blob), link=document.createElement('a');
    link.href=url;link.download='nexamarket-analytics-'+$('analytics-from').value+'-to-'+$('analytics-to').value+'.csv';
    document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
  }

  // Business verification is a manual CAC review; never infer approval from an uploaded file.
  async function loadBusinessVerifications() {
    loadEmailVerificationRequests();
    const list=$('business-verification-list');
    list.innerHTML='<div class="loading-state">Loading business verification records…</div>';
    try {
      const params=new URLSearchParams({status:$('business-verification-status').value,page:String(businessVerificationPage),limit:'25'});
      const data=await api('/vendors/admin/business-verifications?'+params.toString());
      businessVerifications=data.items||[];
      businessVerificationPages=data.pages||1;
      businessVerificationPage=data.page||businessVerificationPage;
      $('business-verification-page-info').textContent='Page '+businessVerificationPage+' of '+businessVerificationPages+' · '+(data.total||0)+' records';
      $('business-verification-prev').disabled=businessVerificationPage<=1;
      $('business-verification-next').disabled=businessVerificationPage>=businessVerificationPages;
      if(!businessVerifications.length){list.innerHTML='<div class="empty-state">No business verification records match this filter.</div>';return;}
      list.innerHTML=businessVerifications.map(item=>{
        const owner=item.vendor?.owner||{};
        const emailState=owner.emailVerifiedAt?'Email verified':'Email not verified';
        return '<article class="record-card business-verification-record"><div class="record-main"><div class="record-heading"><div><h3>'+escapeHtml(item.legalBusinessName)+'</h3><p>'+escapeHtml(item.vendor?.name||'Seller store')+' · '+escapeHtml(item.cacRegistrationNumber)+'</p></div><span class="status-pill '+statusClass(item.status)+'">'+escapeHtml(item.status.replaceAll('_',' '))+'</span></div><div class="record-meta"><span>Owner: '+escapeHtml([owner.firstName,owner.lastName].filter(Boolean).join(' ')||'—')+'</span><span>'+escapeHtml(owner.email||'')+'</span><span>'+emailState+'</span><span>Submitted '+date(item.submittedAt)+'</span></div><p class="business-address-line">Registered address: '+escapeHtml(item.businessAddress)+'</p>'+(item.reviewNote?'<p class="business-review-note"><strong>Previous review note:</strong> '+escapeHtml(item.reviewNote)+'</p>':'')+'</div><div class="business-verification-actions"><form class="business-review-form" data-business-review="'+escapeHtml(item.id)+'"><label>Decision<select name="status" required><option value="VERIFIED">Verify business</option><option value="NEEDS_CORRECTION">Request correction</option><option value="REJECTED">Reject evidence</option></select></label><label>Review note<textarea name="reviewNote" rows="2" maxlength="1000" placeholder="For verification, record the official CAC lookup result and matching registration details"></textarea></label><button class="primary-button" type="submit">Save decision</button></form></div></article>';
      }).join('');
    } catch(error) { list.innerHTML='<div class="empty-state error">'+escapeHtml(error.message)+'</div>'; }
  }

  async function saveBusinessReview(event) {
    event.preventDefault();
    const form=event.target.closest('[data-business-review]');
    if(!form)return;
    const id=form.dataset.businessReview;
    const button=form.querySelector('button[type="submit"]');
    const values=new FormData(form);
    button.disabled=true;button.textContent='Saving decision…';
    try {
      await api('/vendors/admin/business-verifications/'+encodeURIComponent(id)+'/review',{
        method:'PATCH',
        body:JSON.stringify({status:String(values.get('status')||''),reviewNote:String(values.get('reviewNote')||'')}),
      });
      showMessage('Business verification decision saved and seller notified.');
      await loadBusinessVerifications();
    } catch(error) { showMessage(error.message,true);button.disabled=false;button.textContent='Save decision'; }
  }

  async function loadVendors() {
    const list=$('vendor-list');
    const requestId=++vendorRequestSequence;
    list.innerHTML='<div class="loading-state">Loading vendor applications…</div>';
    try {
      const params=new URLSearchParams({status:$('vendor-status').value,page:String(vendorPage),limit:'25'});
      const query=$('vendor-search').value.trim();
      if(query)params.set('q',query);
      const data=await api('/vendors/admin/applications?'+params.toString());
      if(requestId!==vendorRequestSequence)return;
      vendors=data.items||[];
      vendorPages=data.pages||1;
      vendorPage=data.page||vendorPage;
      $('vendor-page-info').textContent='Page '+vendorPage+' of '+vendorPages+' · '+(data.total||0)+' applications';
      $('vendor-prev').disabled=vendorPage<=1;
      $('vendor-next').disabled=vendorPage>=vendorPages;
      if($('vendor-status').value==='PENDING')$('pending-count').textContent=data.total??vendors.length;
      renderVendors();
    } catch(error) {
      if(requestId===vendorRequestSequence)list.innerHTML='<div class="empty-state"><strong>Unable to load vendors</strong>'+escapeHtml(error.message)+'</div>';
    }
  }
  function renderVendors() {
    const filtered=vendors;
    if(!filtered.length){$('vendor-list').innerHTML='<div class="empty-state"><strong>No vendor applications found</strong>There are no records matching this status and search.</div>';return;}
    $('vendor-list').innerHTML=filtered.map(v=>{
      const owner=[v.owner?.firstName,v.owner?.lastName].filter(Boolean).join(' ');
      const details=[['Account owner',owner],['Owner email',v.owner?.email],['Business email',v.contactEmail],['Contact phone',v.contactPhone],['Business type',v.businessType],['Business address',v.businessAddress]];
      const cacStatus=v.businessVerification?.status||'NOT_SUBMITTED';
      const emailVerified=Boolean(v.owner?.emailVerifiedAt);
      const cacVerified=cacStatus==='VERIFIED';
      const canApprove=emailVerified&&cacVerified;
      let actions='';
      if(v.status==='PENDING') actions='<div class="record-actions"><div class="detail-grid"><div><span>Account email</span><strong>'+ (emailVerified?'Verified':'Not verified') +'</strong></div><div><span>CAC verification</span><strong>'+escapeHtml(cacStatus.replaceAll('_',' '))+'</strong></div></div>'+(cacVerified?'':'<button type="button" class="action-button" data-page="business-verifications">Review CAC business verification →</button>')+'<label>Review note / reason<textarea rows="2" data-note="'+escapeHtml(v.id)+'" placeholder="Add instructions or reason for this decision"></textarea></label><div class="action-buttons"><button class="action-button" data-action="approve" data-id="'+escapeHtml(v.id)+'" '+(canApprove?'':'disabled title="Verify the account email and CAC business details first"')+'>Approve vendor</button><button class="action-button danger" data-action="reject" data-id="'+escapeHtml(v.id)+'">Reject</button></div></div>';
      if(v.status==='APPROVED') actions='<div class="record-actions"><label>Suspension reason<textarea rows="2" data-note="'+escapeHtml(v.id)+'" placeholder="Explain why seller access should be paused"></textarea></label><div class="action-buttons"><button class="action-button danger" data-action="suspend" data-id="'+escapeHtml(v.id)+'">Suspend vendor</button></div></div>';
      if(v.status==='SUSPENDED') actions='<div class="record-actions"><label>Reinstatement note<textarea rows="2" data-note="'+escapeHtml(v.id)+'" placeholder="Add a note about restoring seller access"></textarea></label><div class="action-buttons"><button class="action-button" data-action="reinstate" data-id="'+escapeHtml(v.id)+'">Reinstate vendor</button></div></div>';
      const history=(v.statusHistory||[]).map(h=>'<li><strong>'+escapeHtml(h.fromStatus||'APPLICATION')+' → '+escapeHtml(h.toStatus)+'</strong><time>'+escapeHtml(date(h.createdAt))+'</time>'+(h.note?'<p>'+escapeHtml(h.note)+'</p>':'')+'</li>').join('');
      const deleteAccountAction=v.owner?.id?'<div class="record-actions"><button class="action-button danger" type="button" data-vendor-account-delete="'+escapeHtml(v.owner.id)+'" data-account-email="'+escapeHtml(v.owner.email||'')+'">Delete seller account</button><p class="muted">Deletion releases this email and phone number for fresh registration. Old verification is cleared; order and financial audit records are retained.</p></div>':'';
      const editor='<details class="history"><summary>Edit business profile</summary><form data-vendor-edit-form="'+escapeHtml(v.id)+'"><div class="product-editor-grid"><label>Store name<input name="name" required minlength="2" maxlength="100" value="'+escapeHtml(v.name)+'"></label><label>Business type<input name="businessType" required minlength="2" maxlength="60" value="'+escapeHtml(v.businessType)+'"></label><label>Business email<input name="contactEmail" type="email" required maxlength="254" value="'+escapeHtml(v.contactEmail)+'"></label><label>Business phone<input name="contactPhone" type="tel" required value="'+escapeHtml(v.contactPhone)+'"></label><label class="product-editor-wide">Business address<input name="businessAddress" required minlength="8" maxlength="300" value="'+escapeHtml(v.businessAddress)+'"></label><label class="product-editor-wide">Description<textarea name="description" rows="3" maxlength="1000">'+escapeHtml(v.description||'')+'</textarea></label></div><div class="action-buttons"><button class="action-button" type="submit">Save business profile</button></div></form></details>';
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(v.name)+'</h3><p>'+escapeHtml(v.businessType)+' · Submitted '+escapeHtml(date(v.createdAt))+'</p></div><span class="status-pill '+statusClass(v.status)+'">'+escapeHtml(v.status)+'</span></div><div class="detail-grid">'+details.map(([label,value])=>'<div><span>'+escapeHtml(label)+'</span><strong>'+escapeHtml(value||'—')+'</strong></div>').join('')+'</div>'+editor+actions+deleteAccountAction+(v.reviewNote?'<p class="history"><strong>Latest note:</strong> '+escapeHtml(v.reviewNote)+'</p>':'')+(history?'<details class="history"><summary>Status history ('+(v.statusHistory||[]).length+')</summary><ol>'+history+'</ol></details>':'')+'</article>';
    }).join('');
  }
  async function vendorAction(id,action) {
    const vendor=vendors.find(v=>v.id===id); if(!vendor)return;
    const note=document.querySelector('[data-note="'+CSS.escape(id)+'"]')?.value.trim();
    const buttons=document.querySelectorAll('[data-id="'+CSS.escape(id)+'"]');buttons.forEach(b=>b.disabled=true);
    try {
      if(action==='approve'||action==='reject') await api('/vendors/admin/'+encodeURIComponent(id)+'/review',{method:'PATCH',body:JSON.stringify({status:action==='approve'?'APPROVED':'REJECTED',reviewNote:note||undefined})});
      else await api('/vendors/admin/'+encodeURIComponent(id)+'/status',{method:'PATCH',body:JSON.stringify({status:action==='suspend'?'SUSPENDED':'APPROVED',reviewNote:note||undefined})});
      showMessage(action==='approve'?'Vendor application approved.':action==='reject'?'Vendor application rejected.':action==='suspend'?'Vendor account suspended.':'Vendor account reinstated.');
      await loadVendors(); await loadOverview();
    } catch(error) {showMessage(error.message,true);buttons.forEach(b=>b.disabled=false);}
  }

  async function loadInventoryReconciliation() {
    const list=$('inventory-reconciliation-list');
    if(!list)return;
    const requestId=++inventoryReconciliationRequest;
    list.innerHTML='<div class="loading-state">Checking audited order inventory records…</div>';
    try {
      const report=await api('/orders/admin/inventory-reconciliation?page='+inventoryReconciliationPage+'&limit=100');
      if(requestId!==inventoryReconciliationRequest)return;
      inventoryReconciliationPages=Math.max(1,Number(report.pages||1));
      $('inventory-reconciliation-page-label').textContent='Page '+inventoryReconciliationPage+' of '+inventoryReconciliationPages;
      $('inventory-reconciliation-prev').disabled=inventoryReconciliationPage<=1;
      $('inventory-reconciliation-next').disabled=inventoryReconciliationPage>=inventoryReconciliationPages;
      const summary='Page '+inventoryReconciliationPage+': checked '+Number(report.checkedOrders||0).toLocaleString()+' of '+Number(report.totalOrders||0).toLocaleString()+' audited orders · '+Number(report.checkedOrderItems||0).toLocaleString()+' order lines · '+Number(report.discrepancyCount||0).toLocaleString()+' inventory integrity findings on this page.';
      $('inventory-reconciliation-summary').textContent=summary;
      $('inventory-reconciliation-cutoff').textContent='Audit coverage begins '+date(report.auditedFrom)+'. Earlier orders are excluded and are not modified.';
      const rows=report.discrepancies||[];
      const issueDetails={
        MISSING_STOCK_RESERVATION_MOVEMENT:{label:'Missing reservation',description:'No stock reservation movement was found for this order and product.'},
        DUPLICATE_STOCK_RESERVATION_MOVEMENTS:{label:'Duplicate reservations',description:'Multiple stock reservation movements exist for this order and product. Review for a duplicate stock decrement.'},
        STOCK_RESERVATION_QUANTITY_MISMATCH:{label:'Quantity mismatch',description:'The recorded reserved quantity does not match the quantity ordered. Review the movement history before taking action.'}
      };
      list.innerHTML=rows.length?'<div class="record-list">'+rows.map(item=>{
        const issue=issueDetails[item.issue]||{label:'Inventory audit gap',description:'The stock reservation history requires review.'};
        return '<article class="record-card"><div class="record-heading"><div><strong>'+escapeHtml(item.orderNumber)+'</strong><p>'+escapeHtml(item.productName)+' · '+escapeHtml(item.vendorName)+'</p></div><span class="status-pill status-pending">'+escapeHtml(issue.label)+'</span></div><div class="record-meta"><span>Order status: '+escapeHtml(item.orderStatus)+'</span><span>Ordered: '+escapeHtml(item.orderedQuantity)+'</span><span>Reserved: '+escapeHtml(item.recordedQuantity)+'</span><span>Movement records: '+escapeHtml(item.movementCount)+'</span><span>Placed: '+escapeHtml(date(item.orderCreatedAt))+'</span></div><p class="muted">'+escapeHtml(issue.description)+' Review the order before taking any manual action.</p></article>';
      }).join('')+'</div>':'<div class="empty-state"><strong>No inventory audit gaps on this page</strong>All checked order lines have one matching reservation record with the expected quantity.</div>';
    } catch(error) {
      if(requestId===inventoryReconciliationRequest)list.innerHTML='<div class="empty-state"><strong>Unable to run inventory reconciliation</strong>'+escapeHtml(error.message)+'</div>';
    }
  }

  async function loadOrders() {
    const list=$('order-list');
    const requestId=++orderRequestSequence;
    list.innerHTML='<div class="loading-state">Loading marketplace orders…</div>';
    try {
      const params=new URLSearchParams({status:$('order-status').value,page:String(orderPage),limit:'25'});
      const query=$('order-search').value.trim();
      const paymentStatus=$('order-payment-status').value;
      const from=$('order-from-date').value;
      const to=$('order-to-date').value;
      if(query) params.set('q',query);
      if(paymentStatus!=='ALL') params.set('paymentStatus',paymentStatus);
      if(from) params.set('from',from);
      if(to) params.set('to',to);
      const data=await api('/orders/admin?'+params.toString());
      if(requestId!==orderRequestSequence)return;
      orders=data.items||[];
      orderPages=data.pages||1;
      $('order-page-info').textContent='Page '+(data.page||1)+' of '+orderPages+' · '+(data.total||0)+' orders';
      $('order-prev').disabled=orderPage<=1;
      $('order-next').disabled=orderPage>=orderPages;
      renderOrders();
    } catch(error) {
      if(requestId===orderRequestSequence) list.innerHTML='<div class="empty-state"><strong>Unable to load orders</strong>'+escapeHtml(error.message)+'</div>';
    }
  }
  function renderOrders() {
    if(!orders.length){listEmptyOrders();return;}
    $('order-list').innerHTML=orders.map(order=>{
      const customer=[order.customer?.firstName,order.customer?.lastName].filter(Boolean).join(' ')||'Marketplace customer';
      const address=order.shippingAddress||{};
      const addressText=[address.fullName,address.phone,address.addressLine1,address.addressLine2,address.city,address.state,address.postalCode,address.country].filter(Boolean).join(', ');
      const groups=(order.vendorOrders||[]).map(group=>{
        const history=(group.statusHistory||[]).map(event=>'<li><strong>'+escapeHtml(event.fromStatus||'ORDER PLACED')+' → '+escapeHtml(event.toStatus)+'</strong><time>'+escapeHtml(date(event.createdAt))+'</time><p>'+escapeHtml(event.actorRole==='VENDOR'?'Seller update':'Marketplace update')+'</p></li>').join('');
        return '<div class="order-vendor"><strong>'+escapeHtml(group.vendor?.name||'Vendor')+'</strong><span class="status-pill '+statusClass(group.status)+'">'+escapeHtml(group.status)+'</span><p>'+(group.items||[]).map(item=>escapeHtml(item.product?.name)+' × '+escapeHtml(item.quantity)).join(' · ')+'</p><strong>'+money(group.subtotal)+'</strong>'+(history?'<details class="history"><summary>Fulfilment history ('+(group.statusHistory||[]).length+')</summary><ol>'+history+'</ol></details>':'<p class="history">No seller status changes recorded yet.</p>')+'</div>';
      }).join('');
      const payment=order.payment?escapeHtml(order.payment.status)+(order.payment.provider?' · '+escapeHtml(order.payment.provider):''):'Not initiated';
      const attempts=order.payment?.attempts||[];
      const attemptHistory=attempts.length?'<details class="history"><summary>Payment attempts ('+attempts.length+')</summary><div class="detail-grid">'+attempts.map((attempt,index)=>'<div class="order-vendor"><strong>Attempt '+(attempts.length-index)+' · '+escapeHtml(attempt.status)+'</strong><span>'+escapeHtml(attempt.providerChannel||'Paystack')+' · '+money(attempt.amount)+' '+escapeHtml(attempt.currency||'NGN')+'</span><small>Reference: '+escapeHtml(attempt.providerRef)+'</small><small>Started: '+escapeHtml(date(attempt.createdAt))+'</small>'+(attempt.verifiedAt?'<small>Verified: '+escapeHtml(date(attempt.verifiedAt))+'</small>':'')+'</div>').join('')+'</div></details>':'';

      const cases=order.operationalCases||[];
      const caseCards=cases.map(item=>{
        const history=(item.history||[]).map(event=>'<li><strong>'+escapeHtml(event.fromStatus||'OPENED')+' → '+escapeHtml(event.toStatus)+'</strong><time>'+escapeHtml(date(event.createdAt))+'</time><p>'+escapeHtml(event.note||'Case updated')+'</p></li>').join('');
        return '<article class="order-vendor"><div class="record-head"><strong>'+escapeHtml(item.caseType.replaceAll('_',' '))+'</strong><span class="status-pill '+statusClass(item.status)+'">'+escapeHtml(item.status)+'</span></div><p><strong>Priority:</strong> '+escapeHtml(item.priority)+' · '+escapeHtml(item.summary)+'</p>'+(item.resolution?'<p><strong>Resolution:</strong> '+escapeHtml(item.resolution)+'</p>':'')+'<form data-order-case-update data-case-id="'+escapeHtml(item.id)+'" class="case-update-form"><label>Status<select name="status"><option value="OPEN" '+(item.status==='OPEN'?'selected':'')+'>Open</option><option value="IN_REVIEW" '+(item.status==='IN_REVIEW'?'selected':'')+'>In review</option><option value="RESOLVED" '+(item.status==='RESOLVED'?'selected':'')+'>Resolved</option><option value="CLOSED" '+(item.status==='CLOSED'?'selected':'')+'>Closed</option></select></label><label>Priority<select name="priority"><option value="LOW" '+(item.priority==='LOW'?'selected':'')+'>Low</option><option value="NORMAL" '+(item.priority==='NORMAL'?'selected':'')+'>Normal</option><option value="HIGH" '+(item.priority==='HIGH'?'selected':'')+'>High</option><option value="URGENT" '+(item.priority==='URGENT'?'selected':'')+'>Urgent</option></select></label><label>Internal update note<textarea name="note" rows="2" minlength="3" maxlength="2000" required placeholder="Record the action taken or latest finding"></textarea></label><label>Resolution summary (required to resolve/close)<textarea name="resolution" rows="2" minlength="8" maxlength="2000" placeholder="Document the final outcome"></textarea></label><button class="action-button" type="submit">Save case update</button></form><details class="history"><summary>Case audit history ('+(item.history||[]).length+')</summary><ol>'+history+'</ol></details></article>';
      }).join('');
      const casesPanel='<details class="history"><summary>Operational cases ('+cases.length+')</summary><form data-order-case-create data-order-id="'+escapeHtml(order.id)+'" class="case-update-form"><label>Case type<select name="caseType"><option value="DELIVERY_EXCEPTION">Delivery exception</option><option value="CUSTOMER_DISPUTE">Customer dispute</option><option value="SELLER_ISSUE">Seller issue</option><option value="CANCELLATION_REVIEW">Cancellation review</option><option value="OTHER">Other</option></select></label><label>Priority<select name="priority"><option value="NORMAL">Normal</option><option value="LOW">Low</option><option value="HIGH">High</option><option value="URGENT">Urgent</option></select></label><label>Case summary<textarea name="summary" rows="2" minlength="8" maxlength="1000" required placeholder="Describe the operational issue and the action needed"></textarea></label><button class="action-button" type="submit">Open operational case</button></form>'+caseCards+'</details>';
      const refundPanel=order.payment?.status==='SUCCESS'&&order.status!=='REFUNDED'?'<details class="history"><summary>Open refund review</summary><label class="refund-reason-label">Full refund reason<textarea rows="2" maxlength="500" data-refund-reason="'+escapeHtml(order.payment.id)+'" placeholder="Describe why this order requires a full refund"></textarea></label><button class="action-button" type="button" data-refund-request="'+escapeHtml(order.payment.id)+'">Open refund review</button></details>':'';
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(order.orderNumber)+'</h3><p>'+escapeHtml(customer)+' · '+escapeHtml(date(order.createdAt))+'</p></div><div><span class="status-pill '+statusClass(order.status)+'">'+escapeHtml(order.status)+'</span><p class="eyebrow">PAYMENT: '+payment+'</p></div></div>'+groups+'<div class="order-total"><span>Customer order total</span><strong>'+money(order.total??order.subtotal)+'</strong></div><details class="history"><summary>Delivery and order details</summary><div class="detail-grid"><div><span>Delivery contact</span><strong>'+escapeHtml(address.fullName||'—')+'</strong></div><div><span>Delivery phone</span><strong>'+escapeHtml(address.phone||'—')+'</strong></div><div><span>Delivery address</span><strong>'+escapeHtml(addressText||'Not provided')+'</strong></div><div><span>Order reference</span><strong>'+escapeHtml(order.orderNumber)+'</strong></div><div><span>Delivery fee</span><strong>'+money(order.deliveryFee)+'</strong></div><div><span>Currency</span><strong>'+escapeHtml(order.currency||'NGN')+'</strong></div></div></details>'+attemptHistory+casesPanel+refundPanel+'</article>';
    }).join('');
  }
  function listEmptyOrders() {
    $('order-list').innerHTML='<div class="empty-state"><strong>No marketplace orders found</strong>Try another search or status filter.</div>';
  }


  async function createOrderOperationalCase(form) {
    const data=new FormData(form);
    const orderId=form.dataset.orderId;
    const payload={caseType:data.get('caseType'),priority:data.get('priority'),summary:data.get('summary')};
    try {
      await api('/orders/admin/'+encodeURIComponent(orderId)+'/cases',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      showMessage('Operational case opened.');
      await loadOrders();
    } catch(error) {showMessage(error.message,true);}
  }
  async function updateOrderOperationalCase(form) {
    const data=new FormData(form);
    const payload={status:data.get('status'),priority:data.get('priority'),note:data.get('note'),resolution:data.get('resolution')};
    try {
      await api('/orders/admin/cases/'+encodeURIComponent(form.dataset.caseId),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      showMessage('Operational case updated.');
      await loadOrders();
    } catch(error) {showMessage(error.message,true);}
  }


  async function loadDisputes() {
    const list=$('dispute-list');
    list.innerHTML='<div class="loading-state">Loading order disputes…</div>';
    try {
      const params=new URLSearchParams({status:$('dispute-status').value,page:String(disputePage),limit:'25'});
      const query=$('dispute-search').value.trim(); if(query) params.set('q',query);
      const data=await api('/orders/admin/cases?'+params.toString());
      disputePages=data.pages||1;
      $('dispute-page-info').textContent='Page '+(data.page||1)+' of '+disputePages+' · '+(data.total||0)+' cases';
      $('dispute-prev').disabled=disputePage<=1;$('dispute-next').disabled=disputePage>=disputePages;
      $('dispute-counts').innerHTML=['OPEN','IN_REVIEW','RESOLVED','CLOSED'].map(status=>'<article class="metric-card"><span>'+status.replace('_',' ')+'</span><strong>'+Number(data.counts?.[status]||0)+'</strong><small>Order issues</small></article>').join('');
      if(!(data.items||[]).length){list.innerHTML='<div class="empty-state"><strong>No order issues found</strong>Try another status or search.</div>';return;}
      list.innerHTML=data.items.map(item=>{
        const history=(item.history||[]).map(event=>'<li><strong>'+escapeHtml(event.toStatus.replaceAll('_',' '))+'</strong><time>'+escapeHtml(date(event.createdAt))+'</time><p>'+escapeHtml(event.note||'Case updated')+'</p></li>').join('');
        const vendors=(item.order.vendorOrders||[]).map(v=>escapeHtml(v.vendor?.name||'Seller')+' · '+escapeHtml(v.status)).join(' / ');
        const customer=[item.order.customer?.firstName,item.order.customer?.lastName].filter(Boolean).join(' ')||item.order.customer?.email||'Customer';
        return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(item.order.orderNumber)+' · '+escapeHtml(item.caseType.replaceAll('_',' '))+'</h3><p>'+escapeHtml(customer)+' · '+escapeHtml(date(item.createdAt))+'</p></div><span class="status-pill '+statusClass(item.status)+'">'+escapeHtml(item.status)+'</span></div><p><strong>Customer report:</strong> '+escapeHtml(item.summary)+'</p><div class="record-meta"><span>Priority: '+escapeHtml(item.priority)+'</span><span>Order: '+escapeHtml(item.order.status)+'</span><span>'+vendors+'</span></div>'+(item.resolution?'<p><strong>Resolution:</strong> '+escapeHtml(item.resolution)+'</p>':'')+'<form data-dispute-update data-case-id="'+escapeHtml(item.id)+'" class="case-update-form"><label>Case status<select name="status"><option value="OPEN" '+(item.status==='OPEN'?'selected':'')+'>Open</option><option value="IN_REVIEW" '+(item.status==='IN_REVIEW'?'selected':'')+'>In review</option><option value="RESOLVED" '+(item.status==='RESOLVED'?'selected':'')+'>Resolved</option><option value="CLOSED" '+(item.status==='CLOSED'?'selected':'')+'>Closed</option></select></label><label>Priority<select name="priority"><option value="LOW" '+(item.priority==='LOW'?'selected':'')+'>Low</option><option value="NORMAL" '+(item.priority==='NORMAL'?'selected':'')+'>Normal</option><option value="HIGH" '+(item.priority==='HIGH'?'selected':'')+'>High</option><option value="URGENT" '+(item.priority==='URGENT'?'selected':'')+'>Urgent</option></select></label><label>Internal case note<textarea name="note" rows="2" minlength="3" maxlength="2000" required placeholder="Record investigation findings or follow-up"></textarea></label><label>Resolution summary (required to resolve/close)<textarea name="resolution" rows="2" minlength="8" maxlength="2000" placeholder="Record the outcome for the customer and seller"></textarea></label><button class="action-button" type="submit">Save case decision</button></form><details class="history"><summary>Full case audit &amp; seller responses ('+(item.history||[]).length+')</summary><ol>'+history+'</ol></details></article>';
      }).join('');
    } catch(error) {list.innerHTML='<div class="empty-state"><strong>Unable to load order disputes</strong>'+escapeHtml(error.message)+'</div>';}
  }
  async function updateDisputeCase(form) {
    const data=new FormData(form);
    const payload={status:data.get('status'),priority:data.get('priority'),note:data.get('note'),resolution:data.get('resolution')};
    try {await api('/orders/admin/cases/'+encodeURIComponent(form.dataset.caseId),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});showMessage('Order dispute updated and audit history recorded.');await loadDisputes();}
    catch(error){showMessage(error.message,true);}
  }



  async function generateSendboxWebhookSecret() {
    if(!confirm('Generate a new Sendbox webhook secret? This replaces the current secret. Existing shipments using the previous callback URL may stop sending automatic updates.'))return;
    const button=$('generate-sendbox-webhook-secret');
    if(!button)return;
    button.disabled=true;button.textContent='Generating and securing…';
    try {
      const bytes=new Uint8Array(48);
      crypto.getRandomValues(bytes);
      const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
      const secret=Array.from(bytes,value=>alphabet[value&63]).join('');
      await api('/admin/integrations/render/services/srv-dcii1nuk1f9s73b3hb10/env-vars/SENDBOX_WEBHOOK_SECRET',{method:'PUT',body:JSON.stringify({value:secret,deploy:true})});
      showMessage('A new Sendbox webhook secret has been stored through the protected Environment Variables manager. API deployment started.');
      await loadSendboxCarrierSettings();
    } catch(error) {
      showMessage(error.message||'Unable to configure the Sendbox webhook secret. Check the protected Render connection.',true);
    } finally {
      button.disabled=false;button.textContent='Generate and configure secure webhook secret';
    }
  }

  async function loadSendboxCarrierSettings() {
    const status=$('sendbox-connection-status');
    const output=$('sendbox-operation-output');
    if(status) status.innerHTML='<span class="loading-state">Checking Sendbox configuration…</span>';
    try {
      const result=await api('/shipping/admin/carriers/sendbox/status');
      if(status) status.innerHTML='<div class="carrier-status-details"><span><strong>Provider:</strong> Sendbox</span><span><strong>Configuration:</strong> '+(result.configured?'Connected':'Not configured')+'</span><span><strong>Mode:</strong> '+escapeHtml(String(result.mode||'unknown').toUpperCase())+'</span><span><strong>Capabilities:</strong> '+escapeHtml((result.capabilities||[]).join(', '))+'</span><span><strong>Automatic updates:</strong> '+(result.webhookConfigured?'Webhook protected and ready':'Webhook secret not configured')+'</span></div><p class="settings-help">'+(result.configured?'The API key is stored server-side and is never displayed here.':'Add SENDBOX_API_KEY and SENDBOX_API_URL through Environment Variables to enable carrier requests.')+'</p>';
    } catch(error) {
      if(status) status.innerHTML='<div class="notice error">'+escapeHtml(error.message)+'</div>';
    }
    if(output&&!output.textContent) output.textContent='Carrier request responses will appear here.';
  }
  async function submitSendboxQuote(event) {
    event.preventDefault();
    const output=$('sendbox-operation-output');
    try {
      const payload=JSON.parse($('sendbox-quote-payload').value);
      output.textContent='Requesting a Sendbox delivery quote…';
      const result=await api('/shipping/admin/carriers/sendbox/quotes',{method:'POST',body:JSON.stringify(payload)});
      output.textContent=JSON.stringify(result,null,2);
      showMessage('Sendbox quote request completed.');
    } catch(error) { output.textContent=error.message||'Quote request failed.'; showMessage(error.message||'Quote request failed.',true); }
  }
  async function submitSendboxBooking(event) {
    event.preventDefault();
    const output=$('sendbox-operation-output');
    const orderId=$('sendbox-booking-order-id').value.trim();
    try {
      const payload=JSON.parse($('sendbox-booking-payload').value);
      output.textContent='Submitting shipment booking…';
      const result=await api('/shipping/admin/carriers/sendbox/shipments/'+encodeURIComponent(orderId),{method:'POST',body:JSON.stringify(payload)});
      output.textContent=JSON.stringify(result,null,2);
      showMessage(result.requiresWalletFunding?'Sendbox created a draft shipment. Fund the Sendbox wallet, then refresh tracking before treating this parcel as shipped.':'Shipment reference saved. The order advances only when Sendbox reports pickup or transit.');
    } catch(error) { output.textContent=error.message||'Shipment booking failed.'; showMessage(error.message||'Shipment booking failed.',true); }
  }
  async function refreshSendboxTracking(event) {
    event.preventDefault();
    const output=$('sendbox-operation-output');
    const orderId=$('sendbox-tracking-order-id').value.trim();
    try {
      output.textContent='Refreshing carrier tracking…';
      const result=await api('/shipping/admin/carriers/sendbox/shipments/'+encodeURIComponent(orderId)+'/track',{method:'POST',body:'{}'});
      output.textContent=JSON.stringify(result,null,2);
      showMessage('Carrier tracking refreshed.');
      loadAdminFulfilment();
    } catch(error) { output.textContent=error.message||'Tracking refresh failed.'; showMessage(error.message||'Tracking refresh failed.',true); }
  }

  async function generateShipbubbleWebhookSecret() {
    if(!confirm('Generate a new Shipbubble webhook secret? Existing callback URLs using the previous secret will stop authenticating.'))return;
    const button=$('generate-shipbubble-webhook-secret');
    if(!button)return;
    button.disabled=true;button.textContent='Generating and securing…';
    try {
      const bytes=new Uint8Array(48);
      crypto.getRandomValues(bytes);
      const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
      const secret=Array.from(bytes,value=>alphabet[value&63]).join('');
      await api('/admin/integrations/render/services/srv-dcii1nuk1f9s73b3hb10/env-vars/SHIPBUBBLE_WEBHOOK_SECRET',{method:'PUT',body:JSON.stringify({value:secret,deploy:true})});
      const callbackUrl='https://nexamarket-api.onrender.com/api/v1/shipping/webhooks/shipbubble/'+secret;
      const callbackField=$('shipbubble-webhook-url');
      const copyButton=$('copy-shipbubble-webhook-url');
      if(callbackField){callbackField.textContent='One-time callback URL for Shipbubble Settings → API Keys & Webhook: '+callbackUrl;callbackField.hidden=false;}
      if(copyButton)copyButton.hidden=false;
      showMessage('Shipbubble webhook secret stored securely. Copy the one-time callback URL below into your Shipbubble dashboard. API deployment started.');
      await loadShipbubbleCarrierSettings();
    } catch(error) {
      showMessage(error.message||'Unable to configure the Shipbubble webhook secret.',true);
    } finally {
      button.disabled=false;button.textContent='Generate and configure secure webhook secret';
    }
  }

  async function loadShipbubbleCarrierSettings() {
    const status=$('shipbubble-connection-status');
    const output=$('shipbubble-operation-output');
    if(status)status.innerHTML='<span class="loading-state">Checking Shipbubble configuration…</span>';
    try {
      const result=await api('/shipping/admin/carriers/shipbubble/status');
      if(status)status.innerHTML='<div class="carrier-status-details"><span><strong>Provider:</strong> Shipbubble</span><span><strong>Configuration:</strong> '+(result.configured?'Connected':'Not configured')+'</span><span><strong>Mode:</strong> '+escapeHtml(String(result.mode||'unknown').toUpperCase())+'</span><span><strong>Automatic updates:</strong> '+(result.webhookConfigured?'Webhook secret configured':'Webhook secret not configured')+'</span><span><strong>Capabilities:</strong> '+escapeHtml((result.capabilities||[]).join(', '))+'</span></div><p class="settings-help">'+(result.configured?'The API key is stored server-side and is never displayed here.':'Add SHIPBUBBLE_API_KEY through Environment Variables to enable carrier requests.')+'</p>';
    } catch(error) {
      if(status)status.innerHTML='<div class="notice error">'+escapeHtml(error.message)+'</div>';
    }
    if(output&&!output.textContent)output.textContent='Shipbubble responses will appear here.';
  }

  async function submitShipbubbleAddress(event) {
    event.preventDefault();
    const output=$('shipbubble-operation-output');
    try {
      const payload=JSON.parse($('shipbubble-address-payload').value);
      output.textContent='Validating address with Shipbubble…';
      const result=await api('/shipping/admin/carriers/shipbubble/addresses/validate',{method:'POST',body:JSON.stringify(payload)});
      output.textContent=JSON.stringify(result,null,2);
      showMessage('Address validation completed. Copy the returned address_code into the sender or recipient code in your rate request.');
    } catch(error) {output.textContent=error.message||'Address validation failed.';showMessage(error.message||'Address validation failed.',true);}
  }

  async function submitShipbubbleQuote(event) {
    event.preventDefault();
    const output=$('shipbubble-operation-output');
    try {
      const payload=JSON.parse($('shipbubble-quote-payload').value);
      output.textContent='Requesting Shipbubble delivery rates…';
      const result=await api('/shipping/admin/carriers/shipbubble/quotes',{method:'POST',body:JSON.stringify(payload)});
      output.textContent=JSON.stringify(result,null,2);
      showMessage('Shipbubble rate request completed. Use the returned request token and courier identifiers to book.');
    } catch(error) {output.textContent=error.message||'Shipbubble rate request failed.';showMessage(error.message||'Shipbubble rate request failed.',true);}
  }

  async function submitShipbubbleBooking(event) {
    event.preventDefault();
    const output=$('shipbubble-operation-output');
    const orderId=$('shipbubble-booking-order-id').value.trim();
    try {
      const payload=JSON.parse($('shipbubble-booking-payload').value);
      output.textContent='Submitting Shipbubble shipment booking…';
      const result=await api('/shipping/admin/carriers/shipbubble/shipments/'+encodeURIComponent(orderId),{method:'POST',body:JSON.stringify(payload)});
      output.textContent=JSON.stringify(result,null,2);
      showMessage('Shipbubble shipment reference saved. The order advances only when the carrier reports pickup or transit.');
    } catch(error) {output.textContent=error.message||'Shipbubble booking failed.';showMessage(error.message||'Shipbubble booking failed.',true);}
  }

  async function refreshShipbubbleTracking(event) {
    event.preventDefault();
    const output=$('shipbubble-operation-output');
    const orderId=$('shipbubble-tracking-order-id').value.trim();
    try {
      output.textContent='Refreshing Shipbubble tracking…';
      const result=await api('/shipping/admin/carriers/shipbubble/shipments/'+encodeURIComponent(orderId)+'/track',{method:'POST',body:'{}'});
      output.textContent=JSON.stringify(result,null,2);
      showMessage('Shipbubble tracking refreshed.');
      loadAdminFulfilment();
    } catch(error) {output.textContent=error.message||'Shipbubble tracking refresh failed.';showMessage(error.message||'Shipbubble tracking refresh failed.',true);}
  }

  async function loadAdminFulfilment() {
    const list=$('fulfilment-list'), counts=$('fulfilment-counts');
    if(!list||!counts)return;
    list.innerHTML='<div class="loading-state">Loading fulfilment activity…</div>';
    try {
      const status=$('fulfilment-status').value||'ALL';
      const limit=$('fulfilment-limit').value||'50';
      const result=await api('/orders/admin/fulfilment-monitoring?status='+encodeURIComponent(status)+'&limit='+encodeURIComponent(limit));
      const values=result.statusCounts||{};
      counts.innerHTML=[['Awaiting processing',values.PENDING||0],['Being processed',values.PROCESSING||0],['In transit',values.SHIPPED||0],['Active shipments',result.total||0]].map(([label,value])=>'<article class="metric-card"><span>'+label+'</span><strong>'+Number(value).toLocaleString('en-NG')+'</strong></article>').join('');
      const records=Array.isArray(result.items)?result.items:[];
      if(!records.length){list.innerHTML='<div class="empty-state"><strong>No active fulfilment shipments</strong>There are no paid or cash-on-delivery shipments in the selected stage.</div>';return;}
      const age=value=>{const hours=Number(value||0);return hours<1?Math.max(1,Math.round(hours*60))+' min':hours<24?hours.toFixed(1)+' hr':(hours/24).toFixed(1)+' days';};
      list.innerHTML=records.map(item=>{
        const products=(item.items||[]).map(line=>'<li>'+escapeHtml(line.product?.name||'Product')+' × '+Number(line.quantity||0)+'</li>').join('');
        const trackingDetails=[
          item.carrierName?'<span><strong>Carrier:</strong> '+escapeHtml(item.carrierName)+'</span>':'',
          item.trackingNumber?'<span><strong>Tracking reference:</strong> '+escapeHtml(item.trackingNumber)+'</span>':'',
          item.estimatedDeliveryAt?'<span><strong>Estimated delivery:</strong> '+escapeHtml(date(item.estimatedDeliveryAt))+'</span>':'',
          item.shippedAt?'<span><strong>Shipped:</strong> '+escapeHtml(date(item.shippedAt))+'</span>':'',
          item.deliveredAt?'<span><strong>Delivered:</strong> '+escapeHtml(date(item.deliveredAt))+'</span>':'',
          item.trackingUrl?'<a href="'+escapeHtml(item.trackingUrl)+'" target="_blank" rel="noopener noreferrer">Open carrier tracking ↗</a>':''
        ].filter(Boolean).join('<br>');
        const etaOverdue=item.status==='SHIPPED'&&item.estimatedDeliveryAt&&new Date(item.estimatedDeliveryAt).getTime()<Date.now();
        const etaStatus=etaOverdue?'<span class="status-pill status-rejected">Estimated delivery date passed</span>':'';
        const trackingPanel=trackingDetails?'<div class="record-meta"><span><strong>Shipment tracking</strong><br>'+trackingDetails+'</span>'+etaStatus+'</div>':'';
        return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(item.order?.orderNumber||'Order')+' · '+escapeHtml(item.vendor?.name||'Seller')+'</h3><p>Created '+escapeHtml(date(item.createdAt))+'</p></div><span class="status-pill '+statusClass(item.status)+'">'+escapeHtml(item.status)+'</span></div><div class="record-meta"><span>Payment: '+escapeHtml(item.order?.payment?.status||'—')+' · '+escapeHtml(item.order?.payment?.provider||'—')+'</span><strong>'+age(item.statusAgeHours)+' in current stage</strong></div>'+trackingPanel+'<ul>'+products+'</ul><p class="settings-help">Stage entered: '+escapeHtml(date(item.currentStatusSince))+'</p><span class="settings-help">Open the Orders workspace for the full order record and case history.</span><div class="action-buttons"><button class="secondary-button" type="button" data-carrier-book="'+escapeHtml(item.id)+'">Prepare Sendbox booking</button>'+(item.trackingNumber?'<button class="secondary-button" type="button" data-carrier-track="'+escapeHtml(item.id)+'">Refresh tracking</button>':'')+'</div></article>';
      }).join('');
    } catch(error) {counts.innerHTML='';list.innerHTML='<div class="empty-state"><strong>Unable to load fulfilment monitoring</strong>'+escapeHtml(error.message)+'</div>';}
  }

  async function loadAdminReturns() {
    const list=$('return-request-list');
    if(!list)return;
    list.innerHTML='<div class="loading-state">Loading returns and exchanges…</div>';
    try {
      const status=$('return-status').value||'ALL';
      const records=await api('/orders/admin/returns?status='+encodeURIComponent(status));
      if(!Array.isArray(records)||!records.length){list.innerHTML='<div class="empty-state"><strong>No return or exchange requests</strong>Customer requests for delivered items will appear here.</div>';return;}
      list.innerHTML=records.map(item=>{
        const customer=[item.order?.customer?.firstName,item.order?.customer?.lastName].filter(Boolean).join(' ')||item.order?.customer?.email||'Customer';
        const lines=(Array.isArray(item.items)?item.items:[]).map(line=>'<li>'+escapeHtml(line.productName||'Order item')+' × '+Number(line.quantity||0)+'</li>').join('');
        const history=(item.history||[]).map(event=>'<li><strong>'+escapeHtml(event.toStatus.replaceAll('_',' '))+'</strong><time>'+escapeHtml(date(event.createdAt))+'</time><p>'+escapeHtml(event.note||'Status updated')+'</p><small>'+escapeHtml(event.actorRole||'')+'</small></li>').join('');
        let choices=[];
        if(item.status==='REQUESTED')choices=['APPROVED','REJECTED'];
        else if(item.status==='IN_TRANSIT')choices=['RECEIVED'];
        else if(item.status==='RECEIVED')choices=item.requestType==='EXCHANGE'?['EXCHANGE_COMPLETED','CLOSED']:['CLOSED'];
        else if(item.status==='EXCHANGE_COMPLETED')choices=['CLOSED'];
        const action=choices.length?'<form data-return-update data-return-id="'+escapeHtml(item.id)+'" class="case-update-form"><label>Next status<select name="status">'+choices.map(status=>'<option value="'+status+'">'+status.replaceAll('_',' ')+'</option>').join('')+'</select></label><label>Admin audit note<textarea name="note" rows="2" maxlength="1000" placeholder="Record inspection findings or the decision rationale"></textarea></label><button class="action-button" type="submit">Save return decision</button></form>':'<p class="settings-help">'+(item.status==='APPROVED'?'Waiting for the customer to dispatch the item.':item.status==='REJECTED'?'This request was rejected.':'No further status action is available.')+'</p>';
        return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(item.order?.orderNumber||'Order')+' · '+escapeHtml(item.requestType)+'</h3><p>'+escapeHtml(customer)+' · '+escapeHtml(item.vendorOrder?.vendor?.name||'Seller')+' · '+escapeHtml(date(item.requestedAt))+'</p></div><span class="status-pill '+statusClass(item.status)+'">'+escapeHtml(item.status.replaceAll('_',' '))+'</span></div><p><strong>Customer reason:</strong> '+escapeHtml(item.reason)+'</p><ul>'+lines+'</ul><div class="record-meta"><span>Seller shipment: '+escapeHtml(item.vendorOrder?.status||'—')+'</span><span>Seller response: '+escapeHtml(item.sellerResponse||'—')+'</span></div>'+(item.resolutionNote?'<p><strong>Marketplace note:</strong> '+escapeHtml(item.resolutionNote)+'</p>':'')+action+'<details class="history"><summary>Full return audit history ('+(item.history||[]).length+')</summary><ol>'+history+'</ol></details></article>';
      }).join('');
    } catch(error) {list.innerHTML='<div class="empty-state"><strong>Unable to load returns and exchanges</strong>'+escapeHtml(error.message)+'</div>';}
  }

  async function updateAdminReturn(form) {
    const data=new FormData(form);
    const payload={status:data.get('status'),...(String(data.get('note')||'').trim()?{note:String(data.get('note')).trim()}:{})};
    try {
      await api('/orders/admin/returns/'+encodeURIComponent(form.dataset.returnId),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      showMessage('Return or exchange status updated and audit history recorded.');
      await loadAdminReturns();
    } catch(error) {showMessage(error.message,true);}
  }

  async function loadCustomers() {
    const list=$('customer-list'); list.innerHTML='<div class="loading-state">Loading customer accounts…</div>';
    try {
      const params=new URLSearchParams({page:String(customerPage)});
      if($('customer-status').value!=='ALL') params.set('status',$('customer-status').value);
      if($('customer-role').value!=='ALL') params.set('role',$('customer-role').value);
      if($('customer-search').value.trim()) params.set('q',$('customer-search').value.trim());
      const data=await api('/users/admin/customers?'+params.toString());
      customers=data.items||[]; customerPages=data.pages||1;
      $('customer-page-info').textContent='Page '+(data.page||1)+' of '+customerPages+' · '+(data.total||0)+' accounts';
      $('customer-prev').disabled=customerPage<=1; $('customer-next').disabled=customerPage>=customerPages;
      renderCustomers();
    } catch(error) {list.innerHTML='<div class="empty-state"><strong>Unable to load customer accounts</strong>'+escapeHtml(error.message)+'</div>';}
  }
  function renderCustomers() {
    if(!customers.length){$('customer-list').innerHTML='<div class="empty-state"><strong>No customer accounts found</strong>Try another search or status filter.</div>';return;}
    $('customer-list').innerHTML=customers.map(user=>{
      const name=[user.firstName,user.lastName].filter(Boolean).join(' ');
      const details=[['Email',user.email],['Phone',user.phone],['Account type',user.role],['Orders',user._count?.orders??0],['Email verified',user.emailVerifiedAt?'Yes':'No'],['Joined',date(user.createdAt)]];
      const vendor=user.vendor?'<div class="history"><strong>Seller store:</strong> '+escapeHtml(user.vendor.name)+' · '+escapeHtml(user.vendor.status)+'</div>':'';
      const action=user.isActive
        ? '<div class="record-actions"><label>Reason for suspension<textarea rows="2" data-customer-note="'+escapeHtml(user.id)+'" placeholder="Record the reason for restricting this account"></textarea></label><div class="action-buttons"><button class="action-button danger" data-customer-action="suspend" data-id="'+escapeHtml(user.id)+'">Suspend account</button></div></div>'
        : '<div class="record-actions"><label>Reactivation note<textarea rows="2" data-customer-note="'+escapeHtml(user.id)+'" placeholder="Optional note for the account history"></textarea></label><div class="action-buttons"><button class="action-button" data-customer-action="activate" data-id="'+escapeHtml(user.id)+'">Reactivate account</button></div></div>';
      const history=(user.statusHistory||[]).map(item=>'<li><strong>'+(item.toActive?'Reactivated':'Suspended')+'</strong><time>'+escapeHtml(date(item.createdAt))+'</time>'+(item.note?'<p>'+escapeHtml(item.note)+'</p>':'')+'</li>').join('');
      const deleteAction='<div class="record-actions"><button class="action-button danger" type="button" data-account-delete="'+escapeHtml(user.id)+'" data-account-email="'+escapeHtml(user.email)+'">Delete '+(user.role==='VENDOR'?'seller':'customer')+' account</button><p class="muted">Deletion releases this email and phone number for fresh registration. Old verification is cleared; order and financial audit records are retained.</p></div>';
      const editor='<details class="history"><summary>Edit customer profile</summary><form data-customer-edit-form="'+escapeHtml(user.id)+'"><div class="product-editor-grid"><label>First name<input name="firstName" required minlength="1" maxlength="80" value="'+escapeHtml(user.firstName)+'"></label><label>Last name<input name="lastName" required minlength="1" maxlength="80" value="'+escapeHtml(user.lastName)+'"></label></div><div class="action-buttons"><button class="action-button" type="submit">Save customer profile</button></div></form></details>'+(user.role==='CUSTOMER'?'<div class="record-actions"><button class="action-button" type="button" data-customer-reset="'+escapeHtml(user.id)+'">Send password reset email</button></div>':'');
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(name||'Marketplace customer')+'</h3><p>Account ID · '+escapeHtml(user.id)+'</p></div><span class="status-pill '+(user.isActive?'status-approved':'status-suspended')+'">'+(user.isActive?'ACTIVE':'SUSPENDED')+'</span></div><div class="detail-grid">'+details.map(([label,value])=>'<div><span>'+escapeHtml(label)+'</span><strong>'+escapeHtml(value??'—')+'</strong></div>').join('')+'</div>'+vendor+editor+action+deleteAction+(history?'<details class="history"><summary>Account status history ('+user.statusHistory.length+')</summary><ol>'+history+'</ol></details>':'<p class="history">No account status changes recorded.</p>')+'</article>';
    }).join('');
  }


  async function deleteAdminAccount(userId,email,button) {
    if(!userId||!email)return;
    if(!window.confirm('Delete this account? The account will be disabled, its email and phone number released for a fresh registration, and all old verification credentials revoked. Orders, payments, refunds and financial audit records will be retained.'))return;
    const typed=window.prompt('To confirm, type the account email address exactly:\\n'+email);
    if(typed===null)return;
    if(typed.trim().toLowerCase()!==email.trim().toLowerCase()) {
      showMessage('Deletion cancelled: the email address did not match.',true);
      return;
    }
    if(button)button.disabled=true;
    try {
      const result=await api('/users/admin/customers/'+encodeURIComponent(userId),{
        method:'DELETE',
        body:JSON.stringify({confirmation:typed.trim()})
      });
      showMessage(result.message||'Account deleted. Email and phone number are available for fresh registration and verification.');
      await Promise.all([loadCustomers(),loadVendors(),loadOverview()]);
    } catch(error) {
      showMessage(error.message||'Account deletion failed.',true);
      if(button)button.disabled=false;
    }
  }

  async function sendCustomerPasswordReset(id,button) {
    const customer=customers.find(item=>item.id===id);
    if(!customer || customer.role!=='CUSTOMER') return;
    button.disabled=true;
    try {
      const result=await api('/auth/admin/customers/'+encodeURIComponent(id)+'/password-reset',{method:'POST'});
      showMessage(result.message||'Password reset email sent to the customer.');
    } catch(error) { showMessage(error.message,true); }
    finally { button.disabled=false; }
  }

  async function saveCustomerProfile(event) {
    event.preventDefault();
    const form=event.target.closest('[data-customer-edit-form]'); if(!form)return;
    const id=form.dataset.customerEditForm;
    const button=form.querySelector('button[type="submit"]'); button.disabled=true;
    try {
      const payload={
        firstName:form.querySelector('[name="firstName"]').value.trim(),
        lastName:form.querySelector('[name="lastName"]').value.trim()
      };
      await api('/users/admin/customers/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify(payload)});
      showMessage('Customer profile updated.'); await loadCustomers();
    } catch(error) {showMessage(error.message,true);button.disabled=false;}
  }
  async function saveVendorProfile(event) {
    event.preventDefault();
    const form=event.target.closest('[data-vendor-edit-form]'); if(!form)return;
    const id=form.dataset.vendorEditForm;
    const button=form.querySelector('button[type="submit"]'); button.disabled=true;
    try {
      const payload={
        name:form.querySelector('[name="name"]').value.trim(),
        businessType:form.querySelector('[name="businessType"]').value.trim(),
        contactEmail:form.querySelector('[name="contactEmail"]').value.trim(),
        contactPhone:form.querySelector('[name="contactPhone"]').value.trim(),
        businessAddress:form.querySelector('[name="businessAddress"]').value.trim(),
        description:form.querySelector('[name="description"]').value.trim()||null
      };
      await api('/vendors/admin/'+encodeURIComponent(id)+'/profile',{method:'PATCH',body:JSON.stringify(payload)});
      showMessage('Vendor business profile updated.'); await loadVendors();
    } catch(error) {showMessage(error.message,true);button.disabled=false;}
  }

  async function customerAction(id,action) {
    const user=customers.find(item=>item.id===id); if(!user)return;
    const note=document.querySelector('[data-customer-note="'+CSS.escape(id)+'"]')?.value.trim();
    const button=document.querySelector('[data-customer-action][data-id="'+CSS.escape(id)+'"]'); if(button)button.disabled=true;
    try {
      await api('/users/admin/customers/'+encodeURIComponent(id)+'/status',{method:'PATCH',body:JSON.stringify({status:action==='suspend'?'SUSPENDED':'ACTIVE',note:note||undefined})});
      showMessage(action==='suspend'?'Account suspended and audit history recorded.':'Account reactivated and audit history recorded.');
      await loadCustomers();
    } catch(error) {showMessage(error.message,true);if(button)button.disabled=false;}
  }



  let categoryItems=[];
  let editingCategoryId='';
  async function loadCategories() {
    $('category-list').innerHTML='<div class="loading-state">Loading categories…</div>';
    try {
      categoryItems=await api('/categories');
      const options='<option value="">Top-level category</option>'+categoryItems.filter(item=>!item.parentId).map(item=>'<option value="'+escapeHtml(item.id)+'">'+escapeHtml(item.name)+'</option>').join('');
      $('category-parent').innerHTML=options;
      $('category-count').textContent=categoryItems.length+' categories';
      const roots=categoryItems.filter(item=>!item.parentId);
      $('category-list').innerHTML=roots.map(root=>{
        const children=categoryItems.filter(item=>item.parentId===root.id);
        return '<article class="record-card"><div class="record-header"><div><h3>'+escapeHtml(root.name)+'</h3><small>Main category</small></div><div class="action-buttons"><button class="secondary-button" data-category-edit="'+escapeHtml(root.id)+'">Edit</button><button class="button-danger" data-category-delete="'+escapeHtml(root.id)+'">Delete</button></div></div>'+(children.length?'<div class="record-list">'+children.map(child=>'<div class="record-card"><div class="record-header"><div><strong>↳ '+escapeHtml(child.name)+'</strong><small>Subcategory of '+escapeHtml(root.name)+'</small></div><div class="action-buttons"><button class="secondary-button" data-category-edit="'+escapeHtml(child.id)+'">Edit</button><button class="button-danger" data-category-delete="'+escapeHtml(child.id)+'">Delete</button></div></div></div>').join('')+'</div>':'<p class="muted">No subcategories yet.</p>')+'</article>';
      }).join('')||'<div class="empty-state">No categories yet. Create your first marketplace category.</div>';
    } catch(error) { $('category-list').innerHTML='<div class="notice error">'+escapeHtml(error.message)+'</div>'; }
  }
  function resetCategoryForm() {
    editingCategoryId=''; $('category-form').reset(); $('category-form-title').textContent='Add a category';
    $('save-category').textContent='Save category'; $('cancel-category-edit').hidden=true;
  }
  async function saveCategory(event) {
    event.preventDefault(); const button=$('save-category'); button.disabled=true;
    try {
      const payload={name:$('category-name').value.trim(),parentId:$('category-parent').value||null};
      await api(editingCategoryId?'/categories/admin/'+encodeURIComponent(editingCategoryId):'/categories/admin',{
        method:editingCategoryId?'PATCH':'POST',body:JSON.stringify(payload)
      });
      showMessage(editingCategoryId?'Category updated.':'Category created.');
      resetCategoryForm(); await loadCategories();
    } catch(error) {showMessage(error.message,true);}
    finally {button.disabled=false;}
  }
  async function categoryAction(event) {
    const edit=event.target.closest('[data-category-edit]');
    const remove=event.target.closest('[data-category-delete]');
    if(edit) {
      const item=categoryItems.find(category=>category.id===edit.dataset.categoryEdit); if(!item)return;
      editingCategoryId=item.id; $('category-name').value=item.name;
      $('category-parent').value=item.parentId||'';
      $('category-form-title').textContent='Edit category';
      $('save-category').textContent='Save changes'; $('cancel-category-edit').hidden=false;
      $('category-form').scrollIntoView({behavior:'smooth',block:'start'}); $('category-name').focus();
    } else if(remove) {
      const item=categoryItems.find(category=>category.id===remove.dataset.categoryDelete); if(!item)return;
      if(!confirm('Delete "'+item.name+'"? Categories with products or subcategories cannot be deleted.'))return;
      try {await api('/categories/admin/'+encodeURIComponent(item.id),{method:'DELETE'});showMessage('Category deleted.');await loadCategories();}
      catch(error){showMessage(error.message,true);}
    }
  }

  async function loadProductOptions() {
    if(productOptionsLoaded)return;
    try {
      const [categories,vendorData]=await Promise.all([api('/categories'),api('/vendors/admin/applications?status=APPROVED')]);
      productCategories=categories||[]; productVendors=vendorData.items||[];
      $('new-product-category').innerHTML='<option value="">Uncategorised</option>'+productCategories.map(item=>'<option value="'+escapeHtml(item.id)+'">'+escapeHtml(item.name)+'</option>').join('');
      $('new-product-vendor').innerHTML='<option value="">Select approved seller</option>'+productVendors.map(item=>'<option value="'+escapeHtml(item.id)+'">'+escapeHtml(item.name)+'</option>').join('');
      $('create-admin-product').disabled=productVendors.length===0;
      if(!productVendors.length)$('product-create-help').textContent='Approve a seller account before creating products for that store.';
      productOptionsLoaded=true;
    } catch(error) { showMessage('Product form options could not be loaded: '+error.message,true); }
  }
  function productCategoryOptions(selected) {
    return '<option value="">Uncategorised</option>'+productCategories.map(item=>'<option value="'+escapeHtml(item.id)+'"'+(item.id===selected?' selected':'')+'>'+escapeHtml(item.name)+'</option>').join('');
  }
  async function createAdminProduct(event) {
    event.preventDefault();
    const button=$('create-admin-product'); button.disabled=true;
    try {
      const imageText=$('new-product-images').value.trim();
      const images=imageText?imageText.split('\n').map(value=>value.trim()).filter(Boolean):[];
      if(images.length>5)throw new Error('A product can have up to 5 images.');
      if(images.some(value=>{try{return new URL(value).protocol!=='https:';}catch{return true;}}))throw new Error('Product image URLs must use HTTPS.');
      const payload={vendorId:$('new-product-vendor').value,name:$('new-product-name').value.trim(),description:$('new-product-description').value.trim()||undefined,categoryId:$('new-product-category').value||undefined,price:Number($('new-product-price').value),stock:Number($('new-product-stock').value),images,status:$('new-product-status').value};
      if(!payload.vendorId)throw new Error('Select an approved seller.');
      await api('/products/admin',{method:'POST',body:JSON.stringify(payload)});
      $('product-create-form').reset();
      showMessage('Product created successfully.');
      productPage=1; await loadProducts();
    } catch(error) { showMessage(error.message,true); }
    finally { button.disabled=productVendors.length===0; }
  }
  async function saveAdminProduct(event) {
    event.preventDefault();
    const form=event.target.closest('[data-product-edit-form]'); if(!form)return;
    const id=form.dataset.productEditForm;
    const button=form.querySelector('button[type="submit"]'); if(button)button.disabled=true;
    try {
      const images=form.querySelector('[name="images"]').value.trim();
      const imageList=images?images.split('\n').map(value=>value.trim()).filter(Boolean):[];
      if(imageList.length>5)throw new Error('A product can have up to 5 images.');
      if(imageList.some(value=>{try{return new URL(value).protocol!=='https:';}catch{return true;}}))throw new Error('Product image URLs must use HTTPS.');
      const payload={name:form.querySelector('[name="name"]').value.trim(),description:form.querySelector('[name="description"]').value.trim()||null,categoryId:form.querySelector('[name="categoryId"]').value||null,price:Number(form.querySelector('[name="price"]').value),stock:Number(form.querySelector('[name="stock"]').value),images:imageList};
      await api('/products/admin/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify(payload)});
      showMessage('Product details and inventory updated.'); await loadProducts();
    } catch(error) { showMessage(error.message,true); if(button)button.disabled=false; }
  }
  async function loadProductImports(){
    await loadProductOptions();
    loadCjSupplierPanel();
    $('import-source-vendor').innerHTML='<option value="">Select approved seller</option>'+productVendors.map(v=>'<option value="'+escapeHtml(v.id)+'">'+escapeHtml(v.name)+'</option>').join('');
    try{
      const [sources,queue]=await Promise.all([api('/admin/product-imports/sources'),api('/admin/product-imports/queue')]);
      importSources=sources||[];importedProducts=queue||[];
      $('csv-import-source').innerHTML='<option value="">Select supplier source</option>'+importSources.map(s=>'<option value="'+escapeHtml(s.id)+'">'+escapeHtml(s.name)+'</option>').join('');
      $('import-source-count').textContent=importSources.length+' sources';
      $('import-queue-count').textContent=importedProducts.filter(p=>p.status==='PENDING').length+' pending review · '+importedProducts.length+' total';
      $('import-source-list').innerHTML=importSources.length?importSources.map(s=>'<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(s.name)+'</h3><p>Seller: '+escapeHtml(s.vendor?.name||'—')+' · '+(s._count?.imports||0)+' imported records</p></div><span class="status-pill '+(s.isActive?'status-active':'status-archived')+'">'+(s.isActive?'ACTIVE':'PAUSED')+'</span></div><div class="detail-grid"><div><span>Feed URL</span><strong>'+escapeHtml(s.feedUrl||'CSV upload only')+'</strong></div><div><span>Markup</span><strong>'+Number(s.markupPercent||0).toFixed(2)+'%</strong></div><div><span>Last imported</span><strong>'+date(s.lastImportedAt)+'</strong></div></div><div class="action-buttons"><button class="action-button" data-import-run="'+escapeHtml(s.id)+'" '+(!s.feedUrl||!s.isActive?'disabled':'')+'>Fetch feed now</button><button class="secondary-button" data-import-toggle="'+escapeHtml(s.id)+'" data-active="'+String(s.isActive)+'">'+(s.isActive?'Pause source':'Activate source')+'</button></div></article>').join(''):'<div class="empty-state"><strong>No supplier sources yet</strong>Add a source or import an authorised CSV feed.</div>';
      $('import-queue-list').innerHTML=importedProducts.length?importedProducts.map(p=>'<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(p.name)+'</h3><p>'+escapeHtml(p.source?.name||'Supplier')+' · SKU '+escapeHtml(p.externalId)+'</p></div><span class="status-pill status-'+escapeHtml(String(p.status).toLowerCase())+'">'+escapeHtml(p.status)+'</span></div><div class="detail-grid"><div><span>Source price</span><strong>'+money(p.sourcePrice)+'</strong></div><div><span>Proposed price</span><strong>'+money(p.proposedPrice)+'</strong></div><div><span>Stock</span><strong>'+p.stock+'</strong></div><div><span>Images</span><strong>'+p.images.length+'</strong></div><div><span>Category hint</span><strong>'+escapeHtml(p.categoryHint||'—')+'</strong></div><div><span>Seller</span><strong>'+escapeHtml(p.source?.vendor?.name||'—')+'</strong></div></div>'+(p.status==='PENDING'?'<div class="record-actions"><label>Review note<textarea rows="2" data-import-note="'+escapeHtml(p.id)+'" placeholder="Optional review note"></textarea></label><label>Category<select data-import-category="'+escapeHtml(p.id)+'">'+productCategoryOptions('')+'</select></label><div class="action-buttons"><button class="action-button" data-import-review="approve" data-id="'+escapeHtml(p.id)+'">Approve &amp; publish</button><button class="action-button danger" data-import-review="reject" data-id="'+escapeHtml(p.id)+'">Reject</button></div></div>':'<p class="settings-help">'+escapeHtml(p.reviewNote||'Reviewed')+'</p>')+'</article>').join(''):'<div class="empty-state"><strong>No imported products yet</strong>Run a supplier feed or upload CSV to populate this queue.</div>';
    }catch(error){$('import-source-list').innerHTML='<div class="empty-state">'+escapeHtml(error.message)+'</div>';$('import-queue-list').innerHTML='';}
  }
  async function loadCjSupplierPanel(){
    const badge=$('cj-api-status');
    try{
      const status=await api('/admin/product-imports/cj/status');
      badge.textContent=status.configured?'CJ API connected':'CJ API key required';
      badge.className='status-pill '+(status.configured?'status-approved':'status-pending');
      const fx=status.exchangeRate;
      $('cj-fx-rate').textContent=fx?'₦'+Number(fx.rate).toLocaleString('en-NG',{minimumFractionDigits:2,maximumFractionDigits:6}):'Unavailable';
      $('cj-fx-provider').textContent=fx?fx.provider:'—';
      $('cj-fx-updated').textContent=fx?date(fx.fetchedAt):'—';
      $('cj-fx-next').textContent=fx?date(fx.nextUpdateAt):'—';
      $('cj-fx-note').textContent=fx?(fx.manualOverride?'Manual override active. Refresh from provider to resume automatic rates.':(fx.stale?'Provider unavailable; showing the last cached rate.':'Automatic reference rate · '+(fx.stale?'stale':'current'))):'No exchange rate is cached yet. Refresh to fetch the current USD/NGN reference rate.';
      if(fx)$('cj-fx-override').placeholder=Number(fx.rate).toFixed(4);
    }catch(error){
      badge.textContent='Status unavailable';badge.className='status-pill status-pending';
      $('cj-fx-rate').textContent='Unavailable';$('cj-fx-note').textContent=error.message||'Unable to load CJ supplier status.';
    }
  }
  $('cj-fx-refresh')?.addEventListener('click',async event=>{
    const button=event.currentTarget;button.disabled=true;button.textContent='Refreshing…';
    try{await api('/admin/product-imports/cj/exchange-rate/refresh',{method:'POST'});showMessage('USD/NGN reference rate refreshed.');await loadCjSupplierPanel();}
    catch(error){showMessage(error.message||'Exchange rate refresh failed.',true);}
    finally{button.disabled=false;button.textContent='Refresh exchange rate';}
  });
  $('cj-fx-override-form')?.addEventListener('submit',async event=>{
    event.preventDefault();const button=event.submitter;button.disabled=true;
    try{await api('/admin/product-imports/cj/exchange-rate/override',{method:'POST',body:JSON.stringify({rate:Number($('cj-fx-override').value)})});$('cj-fx-override').value='';showMessage('Manual USD/NGN rate override applied.');await loadCjSupplierPanel();}
    catch(error){showMessage(error.message||'Unable to apply exchange-rate override.',true);}
    finally{button.disabled=false;}
  });
  $('cj-search-form')?.addEventListener('submit',async event=>{
    event.preventDefault();const button=$('cj-search-button');button.disabled=true;button.textContent='Searching…';
    const list=$('cj-search-results');list.innerHTML='<div class="loading-state">Searching CJ catalogue…</div>';
    try{
      const params=new URLSearchParams({q:$('cj-search-query').value.trim(),page:String($('cj-search-page').value||1),countryCode:'CN'});
      const result=await api('/admin/product-imports/cj/search?'+params.toString());
      const products=result.products||[];
      list.innerHTML=products.length?products.map(p=>'<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(p.name)+'</h3><p>SKU '+escapeHtml(p.sku||'—')+' · '+escapeHtml(p.category||'Uncategorised')+'</p></div>'+(p.image&&/^https:\/\//i.test(p.image)?'<img src="'+escapeHtml(p.image)+'" alt="" loading="lazy" style="width:64px;height:64px;object-fit:cover;border-radius:8px">':'')+'</div><div class="detail-grid"><div><span>Supplier price</span><strong>
    event.preventDefault();const b=$('save-import-source');b.disabled=true;
    try{await api('/admin/product-imports/sources',{method:'POST',body:JSON.stringify({name:$('import-source-name').value.trim(),vendorId:$('import-source-vendor').value,feedUrl:$('import-source-url').value.trim()||undefined,markupPercent:Number($('import-source-markup').value)})});event.target.reset();$('import-source-markup').value='0';showMessage('Supplier source saved.');await loadProductImports();}
    catch(error){showMessage(error.message,true);}finally{b.disabled=false;}
  });
  $('product-csv-form')?.addEventListener('submit',async event=>{
    event.preventDefault();const b=$('run-csv-import');b.disabled=true;
    try{const result=await api('/admin/product-imports/csv',{method:'POST',body:JSON.stringify({sourceId:$('csv-import-source').value,csv:$('csv-import-content').value})});showMessage('Import complete: '+result.created+' new, '+result.updated+' updated, '+result.skipped+' skipped.');$('csv-import-content').value='';await loadProductImports();}
    catch(error){showMessage(error.message,true);}finally{b.disabled=false;}
  });
  $('refresh-product-imports')?.addEventListener('click',loadProductImports);
  $('import-source-list')?.addEventListener('click',async event=>{
    const run=event.target.closest('[data-import-run]'),toggle=event.target.closest('[data-import-toggle]');
    try{if(run){run.disabled=true;const r=await api('/admin/product-imports/sources/'+encodeURIComponent(run.dataset.importRun)+'/import',{method:'POST'});showMessage('Feed import complete: '+r.created+' new, '+r.updated+' updated, '+r.skipped+' skipped.');}
      if(toggle){toggle.disabled=true;await api('/admin/product-imports/sources/'+encodeURIComponent(toggle.dataset.importToggle),{method:'PATCH',body:JSON.stringify({isActive:toggle.dataset.active!=='true'})});showMessage('Supplier source updated.');}
      await loadProductImports();}catch(error){showMessage(error.message,true);if(run)run.disabled=false;if(toggle)toggle.disabled=false;}
  });
  $('import-queue-list')?.addEventListener('click',async event=>{
    const button=event.target.closest('[data-import-review]');if(!button)return;button.disabled=true;
    try{const id=button.dataset.id;await api('/admin/product-imports/'+encodeURIComponent(id)+'/review',{method:'PATCH',body:JSON.stringify({decision:button.dataset.importReview,note:$('import-queue-list').querySelector('[data-import-note="'+CSS.escape(id)+'"]')?.value||'',categoryId:$('import-queue-list').querySelector('[data-import-category="'+CSS.escape(id)+'"]')?.value||undefined})});showMessage(button.dataset.importReview==='approve'?'Imported product approved and published.':'Imported product rejected.');await loadProductImports();}
    catch(error){showMessage(error.message,true);button.disabled=false;}
  });
  async function loadProducts() {
    await loadProductOptions();
    const list=$('product-list'); list.innerHTML='<div class="loading-state">Loading product listings…</div>';
    try {
      const params=new URLSearchParams({page:String(productPage),limit:'25'});
      if($('product-status').value!=='ALL') params.set('status',$('product-status').value);
      if($('product-search').value.trim()) params.set('q',$('product-search').value.trim());
      const data=await api('/products/admin/moderation?'+params.toString());
      products=data.items||[]; productPages=data.pages||1;
      $('product-page-info').textContent='Page '+(data.page||1)+' of '+productPages+' · '+(data.total||0)+' listings';
      $('product-prev').disabled=productPage<=1; $('product-next').disabled=productPage>=productPages;
      renderProducts();
    } catch(error) {list.innerHTML='<div class="empty-state"><strong>Unable to load product listings</strong>'+escapeHtml(error.message)+'</div>';}
  }
  function renderProducts() {
    if(!products.length){$('product-list').innerHTML='<div class="empty-state"><strong>No product listings found</strong>Try another search or status filter.</div>';return;}
    $('product-list').innerHTML=products.map(product=>{
      const vendor=product.vendor||{};
      const category=product.category?.name||'Uncategorised';
      const details=[['Price',(product.currency||'NGN')+' '+Number(product.price||0).toLocaleString('en-NG',{minimumFractionDigits:2,maximumFractionDigits:2})],['Available stock',product.stock],['Category',category],['Seller status',vendor.status||'—'],['Seller email',vendor.contactEmail||vendor.owner?.email||'—'],['Last updated',date(product.updatedAt)]];
      const isActive=product.status==='ACTIVE';
      const action=isActive
        ? '<div class="record-actions"><label>Reason for removing this listing<textarea rows="2" data-product-note="'+escapeHtml(product.id)+'" placeholder="Explain the marketplace policy or quality concern"></textarea></label><div class="action-buttons"><button class="action-button danger" data-product-action="archive" data-id="'+escapeHtml(product.id)+'">Archive listing</button></div></div>'
        : '<div class="record-actions"><label>Moderation / restoration note<textarea rows="2" data-product-note="'+escapeHtml(product.id)+'" placeholder="Optional note for the moderation record"></textarea></label><div class="action-buttons"><button class="action-button" data-product-action="restore" data-id="'+escapeHtml(product.id)+'">Publish / restore</button></div></div>';
      const history=(product.moderationHistory||[]).map(item=>'<li><strong>'+escapeHtml(item.fromStatus)+' → '+escapeHtml(item.toStatus)+'</strong><time>'+escapeHtml(date(item.createdAt))+'</time>'+(item.note?'<p>'+escapeHtml(item.note)+'</p>':'')+'</li>').join('');
      const image=Array.isArray(product.images)&&product.images[0]&&/^https:\/\//i.test(product.images[0])
        ? '<img src="'+escapeHtml(product.images[0])+'" alt="" loading="lazy" style="width:72px;height:72px;object-fit:cover;border-radius:9px;border:1px solid #e5eaf0">'
        : '<span class="module-icon" aria-hidden="true">▧</span>';
      const editor='<details class="history product-editor"><summary>Edit product and inventory</summary><form data-product-edit-form="'+escapeHtml(product.id)+'"><div class="product-editor-grid"><label>Product name<input name="name" required minlength="2" maxlength="140" value="'+escapeHtml(product.name)+'"></label><label>Price (NGN)<input name="price" type="number" min="0.01" max="999999999999.99" step="0.01" required value="'+escapeHtml(product.price)+'"></label><label>Available stock<input name="stock" type="number" min="0" max="10000000" step="1" required value="'+escapeHtml(product.stock)+'"></label><label>Category<select name="categoryId">'+productCategoryOptions(product.categoryId)+'</select></label><label class="product-editor-wide">Description<textarea name="description" rows="3" maxlength="4000">'+escapeHtml(product.description||'')+'</textarea></label><label class="product-editor-wide">Image URLs (one HTTPS URL per line)<textarea name="images" rows="3">'+escapeHtml((product.images||[]).join('\n'))+'</textarea></label></div><div class="action-buttons"><button class="action-button" type="submit">Save product changes</button></div></form></details>';
      return '<article class="record-card"><div class="record-head"><div style="display:flex;gap:12px;align-items:center">'+image+'<div><h3>'+escapeHtml(product.name)+'</h3><p>'+escapeHtml(vendor.name||'Unknown seller')+' · Listed '+escapeHtml(date(product.createdAt))+'</p></div></div><span class="status-pill '+statusClass(product.status)+'">'+escapeHtml(product.status)+'</span></div><div class="detail-grid">'+details.map(([label,value])=>'<div><span>'+escapeHtml(label)+'</span><strong>'+escapeHtml(value??'—')+'</strong></div>').join('')+'</div>'+(product.description?'<p class="history">'+escapeHtml(product.description)+'</p>':'')+editor+action+(history?'<details class="history"><summary>Moderation history ('+product.moderationHistory.length+')</summary><ol>'+history+'</ol></details>':'<p class="history">No moderation decisions recorded.</p>')+'</article>';
    }).join('');
  }
  async function productAction(id,action) {
    const product=products.find(item=>item.id===id); if(!product)return;
    const note=document.querySelector('[data-product-note="'+CSS.escape(id)+'"]')?.value.trim();
    const button=document.querySelector('[data-product-action][data-id="'+CSS.escape(id)+'"]'); if(button)button.disabled=true;
    try {
      await api('/products/admin/'+encodeURIComponent(id)+'/moderation',{method:'PATCH',body:JSON.stringify({status:action==='archive'?'ARCHIVED':'ACTIVE',note:note||undefined})});
      showMessage(action==='archive'?'Product listing archived and removed from public view.':'Product listing published/restored to public view.');
      await loadProducts();
    } catch(error) {showMessage(error.message,true);if(button)button.disabled=false;}
  }

  async function loadSupport() {
    const list=$('support-list'); list.innerHTML='<div class="loading-state">Loading support tickets…</div>';
    try {
      const params=new URLSearchParams({page:String(supportPage),status:$('support-status').value});
      if($('support-search').value.trim()) params.set('q',$('support-search').value.trim());
      const data=await api('/support/admin/tickets?'+params.toString());
      supportTickets=data.items||[]; supportPages=data.pages||1;
      $('support-page-info').textContent='Page '+(data.page||1)+' of '+supportPages+' · '+(data.total||0)+' tickets';
      $('support-prev').disabled=supportPage<=1; $('support-next').disabled=supportPage>=supportPages;
      renderSupport();
    } catch(error) {list.innerHTML='<div class="empty-state"><strong>Unable to load support tickets</strong>'+escapeHtml(error.message)+'</div>';}
  }
  function renderSupport() {
    if(!supportTickets.length){$('support-list').innerHTML='<div class="empty-state"><strong>No support tickets found</strong>Customer requests will appear here when submitted.</div>';return;}
    $('support-list').innerHTML=supportTickets.map(ticket=>{
      const customer=ticket.user||{};
      const messages=(ticket.messages||[]).map(message=>'<div class="history"><strong>'+escapeHtml(message.senderRole==='ADMIN'?'Support team':'Customer')+'</strong><time>'+escapeHtml(date(message.createdAt))+'</time><p>'+escapeHtml(message.body)+'</p></div>').join('');
      const closed=ticket.status==='CLOSED';
      const reply=closed?'<p class="history">This ticket is closed.</p>':'<div class="record-actions"><label>Reply to customer<textarea rows="3" data-support-reply="'+escapeHtml(ticket.id)+'" placeholder="Write a clear, helpful response"></textarea></label><label>Status after reply<select data-support-status="'+escapeHtml(ticket.id)+'"><option value="IN_PROGRESS">In progress</option><option value="OPEN">Open</option><option value="RESOLVED">Resolved</option><option value="CLOSED">Close ticket</option></select></label><div class="action-buttons"><button class="action-button" data-support-action="reply" data-id="'+escapeHtml(ticket.id)+'">Send reply</button></div></div>';
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(ticket.subject)+'</h3><p>'+escapeHtml([customer.firstName,customer.lastName].filter(Boolean).join(' ')||'Marketplace customer')+' · '+escapeHtml(customer.email||'')+' · Updated '+escapeHtml(date(ticket.updatedAt))+'</p></div><span class="status-pill status-'+escapeHtml(ticket.status.toLowerCase())+'">'+escapeHtml(ticket.status.replace('_',' '))+'</span></div><div class="ticket-thread">'+messages+'</div>'+reply+'</article>';
    }).join('');
  }
  async function sendSupportReply(id) {
    const button=document.querySelector('[data-support-action][data-id="'+CSS.escape(id)+'"]');
    const message=document.querySelector('[data-support-reply="'+CSS.escape(id)+'"]')?.value.trim();
    const status=$('[data-support-status="'+CSS.escape(id)+'"]')?.value;
    if(!message){showMessage('Enter a reply before sending.',true);return;}
    if(button)button.disabled=true;
    try {
      await api('/support/admin/tickets/'+encodeURIComponent(id)+'/reply',{method:'POST',body:JSON.stringify({message,status})});
      showMessage('Reply sent and customer notified.');
      await loadSupport();
    } catch(error){showMessage(error.message,true);if(button)button.disabled=false;}
  }


  async function loadNewsletter() {
    const list=$('newsletter-list'); list.innerHTML='<div class="loading-state">Loading newsletter subscriptions…</div>';
    try {
      const params=new URLSearchParams({page:String(newsletterPage),limit:'25'});
      if($('newsletter-status').value) params.set('status',$('newsletter-status').value);
      if($('newsletter-search').value.trim()) params.set('q',$('newsletter-search').value.trim());
      const data=await api('/newsletter/admin/subscriptions?'+params.toString());
      newsletterSubscriptions=data.items||[]; newsletterPages=data.pages||1;
      $('newsletter-page-info').textContent='Page '+(data.page||1)+' of '+newsletterPages+' · '+(data.total||0)+' subscribers';
      $('newsletter-prev').disabled=newsletterPage<=1; $('newsletter-next').disabled=newsletterPage>=newsletterPages;
      renderNewsletter();
    } catch(error) {list.innerHTML='<div class="empty-state"><strong>Unable to load newsletter subscriptions</strong>'+escapeHtml(error.message)+'</div>';}
  }
  function renderNewsletter() {
    if(!newsletterSubscriptions.length){$('newsletter-list').innerHTML='<div class="empty-state"><strong>No newsletter subscriptions found</strong>New consent-based signups from the marketplace will appear here.</div>';return;}
    $('newsletter-list').innerHTML=newsletterSubscriptions.map(item=>{
      const history=(item.events||[]).map(event=>'<li><strong>'+escapeHtml(event.action)+'</strong><time>'+escapeHtml(date(event.createdAt))+'</time>'+(event.note?'<p>'+escapeHtml(event.note)+'</p>':'')+'</li>').join('');
      const statusOptions='<option value="UNSUBSCRIBED" selected>UNSUBSCRIBED</option>';
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(item.email)+'</h3><p>'+escapeHtml(item.firstName||'Subscriber')+' · Added '+escapeHtml(date(item.createdAt))+'</p></div><span class="status-pill '+statusClass(item.status)+'">'+escapeHtml(item.status)+'</span></div><div class="detail-grid"><div><span>Signup source</span><strong>'+escapeHtml(item.source||'website')+'</strong></div><div><span>Consent recorded</span><strong>'+escapeHtml(date(item.consentAt))+'</strong></div><div><span>Last subscribed</span><strong>'+escapeHtml(date(item.subscribedAt))+'</strong></div><div><span>Unsubscribed</span><strong>'+escapeHtml(date(item.unsubscribedAt))+'</strong></div></div><div class="record-actions"><label>Subscription status<select data-newsletter-status="'+escapeHtml(item.id)+'">'+statusOptions+'</select></label><label>Admin note<textarea rows="2" data-newsletter-note="'+escapeHtml(item.id)+'" placeholder="Optional audit note"></textarea></label><div class="action-buttons"><button class="action-button" data-newsletter-action="save" data-id="'+escapeHtml(item.id)+'">Save status</button><button class="action-button danger" data-newsletter-action="delete" data-id="'+escapeHtml(item.id)+'">Delete</button></div></div>'+(history?'<details class="history"><summary>Subscription history ('+(item.events||[]).length+')</summary><ol>'+history+'</ol></details>':'')+'</article>';
    }).join('');
  }
  async function updateNewsletter(id,action) {
    const item=newsletterSubscriptions.find(entry=>entry.id===id); if(!item)return;
    const button=document.querySelector('[data-newsletter-action][data-id="'+CSS.escape(id)+'"]'); if(button)button.disabled=true;
    try {
      if(action==='delete') {
        await api('/newsletter/admin/subscriptions/'+encodeURIComponent(id),{method:'DELETE'});
        showMessage('Newsletter subscription deleted. The audit event is retained.');
      } else {
        const status=$('[data-newsletter-status="'+CSS.escape(id)+'"]').value;
        const note=$('[data-newsletter-note="'+CSS.escape(id)+'"]').value.trim();
        await api('/newsletter/admin/subscriptions/'+encodeURIComponent(id)+'/status',{method:'PATCH',body:JSON.stringify({status,note:note||undefined})});
        showMessage('Newsletter subscription updated.');
      }
      await loadNewsletter();
    } catch(error){showMessage(error.message,true);if(button)button.disabled=false;}
  }
  function exportNewsletter() {
    const rows=[['Email','First name','Status','Source','Consent recorded','Subscribed at','Unsubscribed at'],...newsletterSubscriptions.map(item=>[item.email,item.firstName||'',item.status,item.source||'',item.consentAt||'',item.subscribedAt||'',item.unsubscribedAt||''])];
    const csv=rows.map(row=>row.map(value=>'"'+String(value??'').replace(/"/g,'""')+'"').join(',')).join('\\r\\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const anchor=document.createElement('a');anchor.href=url;anchor.download='nexamarket-newsletter-page-'+newsletterPage+'.csv';anchor.click();URL.revokeObjectURL(url);
  }


  async function loadReviews() {
    const list=$('review-list');list.innerHTML='<div class="loading-state">Loading product reviews…</div>';
    try {
      const params=new URLSearchParams({page:String(reviewPage),limit:'25',status:$('review-status').value});
      if($('review-search').value.trim())params.set('q',$('review-search').value.trim());
      const data=await api('/products/admin/reviews?'+params.toString());
      reviews=data.items||[];reviewPages=data.pages||1;
      $('review-page-info').textContent='Page '+(data.page||1)+' of '+reviewPages+' · '+(data.total||0)+' reviews';
      $('review-prev').disabled=reviewPage<=1;$('review-next').disabled=reviewPage>=reviewPages;
      renderReviews();
    } catch(error){list.innerHTML='<div class="empty-state"><strong>Unable to load reviews</strong>'+escapeHtml(error.message)+'</div>';}
  }
  function renderReviews() {
    if(!reviews.length){$('review-list').innerHTML='<div class="empty-state"><strong>No reviews found</strong>Customer reviews will appear here after they are submitted.</div>';return;}
    $('review-list').innerHTML=reviews.map(review=>{
      const customer=review.user||{},product=review.product||{};
      const history=(review.moderationHistory||[]).map(event=>'<li><strong>'+escapeHtml(event.fromStatus)+' → '+escapeHtml(event.toStatus)+'</strong><time>'+escapeHtml(date(event.createdAt))+'</time>'+(event.note?'<p>'+escapeHtml(event.note)+'</p>':'')+'</li>').join('');
      const action=review.status==='APPROVED'?'Hide review':'Restore review';
      const next=review.status==='APPROVED'?'hide':'restore';
      const rating=Math.max(0,Math.min(5,Number(review.rating)||0));
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(product.name||'Product review')+'</h3><p>'+escapeHtml([customer.firstName,customer.lastName].filter(Boolean).join(' ')||'Customer')+' · '+escapeHtml(customer.email||'')+' · '+escapeHtml(date(review.createdAt))+'</p></div><span class="status-pill '+(review.status==='APPROVED'?'status-approved':'status-suspended')+'">'+escapeHtml(review.status)+'</span></div><div class="review-rating" aria-label="'+escapeHtml(review.rating)+' out of 5 stars">'+('★'.repeat(rating))+('☆'.repeat(5-rating))+' <span>'+escapeHtml(review.rating)+'/5</span></div>'+(review.title?'<h4>'+escapeHtml(review.title)+'</h4>':'')+'<p class="review-comment">'+escapeHtml(review.comment||'No written comment.')+'</p><div class="detail-grid"><div><span>Verified purchase</span><strong>'+(review.verifiedPurchase?'Yes':'No')+'</strong></div><div><span>Customer</span><strong>'+escapeHtml(customer.email||'—')+'</strong></div><div><span>Product ID</span><strong>'+escapeHtml(product.id||'—')+'</strong></div></div><div class="record-actions"><label>Moderation note<textarea rows="2" data-review-note="'+escapeHtml(review.id)+'" placeholder="Explain this moderation decision"></textarea></label><div class="action-buttons"><button class="action-button '+(next==='hide'?'danger':'')+'" data-review-action="'+next+'" data-id="'+escapeHtml(review.id)+'">'+action+'</button></div></div>'+(history?'<details class="history"><summary>Moderation history ('+(review.moderationHistory||[]).length+')</summary><ol>'+history+'</ol></details>':'<p class="history">No moderation decisions recorded.</p>')+'</article>';
    }).join('');
  }
  async function moderateReview(id,action) {
    const button=document.querySelector('[data-review-action][data-id="'+CSS.escape(id)+'"]');
    const note=$('[data-review-note="'+CSS.escape(id)+'"]')?.value.trim();
    if(button)button.disabled=true;
    try {
      await api('/products/admin/reviews/'+encodeURIComponent(id)+'/status',{method:'PATCH',body:JSON.stringify({status:action==='hide'?'HIDDEN':'APPROVED',note:note||undefined})});
      showMessage(action==='hide'?'Review hidden from public view.':'Review restored to public view.');
      await loadReviews();
    } catch(error){showMessage(error.message,true);if(button)button.disabled=false;}
  }



  async function loadAdminProductQuestions() {
    const list=$('product-question-list');
    if(!list)return;
    list.innerHTML='<div class="loading-state">Loading product questions…</div>';
    try {
      const params=new URLSearchParams({page:String(productQuestionPage),limit:'25',status:$('product-question-status').value});
      if($('product-question-search').value.trim())params.set('q',$('product-question-search').value.trim());
      const data=await api('/products/admin/questions?'+params.toString());
      productQuestions=data.items||[];productQuestionPages=data.pages||1;productQuestionPage=data.page||productQuestionPage;
      $('product-question-page-info').textContent='Page '+productQuestionPage+' of '+productQuestionPages+' · '+(data.total||0)+' questions';
      $('product-question-prev').disabled=productQuestionPage<=1;$('product-question-next').disabled=productQuestionPage>=productQuestionPages;
      renderAdminProductQuestions();
    } catch(error){list.innerHTML='<div class="empty-state"><strong>Unable to load product questions</strong>'+escapeHtml(error.message)+'</div>';}
  }
  function renderAdminProductQuestions() {
    const list=$('product-question-list');
    if(!productQuestions.length){list.innerHTML='<div class="empty-state"><strong>No product questions found</strong>Questions and seller answers will appear here.</div>';return;}
    list.innerHTML=productQuestions.map(item=>{
      const action=item.status==='HIDDEN'?'restore':'hide';
      const actionLabel=action==='restore'?'Restore public Q&A':'Hide public Q&A';
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(item.product?.name||'Product')+'</h3><p>'+escapeHtml(item.vendor?.name||'Seller')+' · '+escapeHtml([item.customer?.firstName,item.customer?.lastName].filter(Boolean).join(' ')||'Customer')+' · '+escapeHtml(date(item.createdAt))+'</p></div><span class="status-pill '+(item.status==='ANSWERED'?'status-approved':item.status==='HIDDEN'?'status-suspended':'status-pending')+'">'+escapeHtml(item.status)+'</span></div><h4>Question</h4><p class="review-comment">'+escapeHtml(item.question)+'</p>'+(item.answer?'<h4>Seller answer</h4><p class="review-comment">'+escapeHtml(item.answer)+'</p>':'<p class="muted">Awaiting seller answer; this question is not public.</p>')+(item.moderationNote?'<p class="business-review-note"><strong>Moderation note:</strong> '+escapeHtml(item.moderationNote)+'</p>':'')+'<div class="record-actions"><label>Moderation note<textarea rows="2" data-product-question-note="'+escapeHtml(item.id)+'" placeholder="Explain this decision"></textarea></label><div class="action-buttons"><button class="action-button '+(action==='hide'?'danger':'')+'" data-product-question-action="'+action+'" data-id="'+escapeHtml(item.id)+'" '+(action==='restore'&&!item.answer?'disabled':'')+'>'+actionLabel+'</button></div></div></article>';
    }).join('');
  }
  async function moderateProductQuestion(id,action) {
    const button=document.querySelector('[data-product-question-action][data-id="'+CSS.escape(id)+'"]');
    const note=$('[data-product-question-note="'+CSS.escape(id)+'"]')?.value.trim();
    if(button)button.disabled=true;
    try {
      await api('/products/admin/questions/'+encodeURIComponent(id)+'/status',{method:'PATCH',body:JSON.stringify({status:action==='hide'?'HIDDEN':'ANSWERED',note:note||undefined})});
      showMessage(action==='hide'?'Product Q&A hidden from public view.':'Product Q&A restored to public view.');
      await loadAdminProductQuestions();
    } catch(error){showMessage(error.message,true);if(button)button.disabled=false;}
  }

  async function loadShippingRates() {
    $('shipping-rate-list').innerHTML='<div class="loading-state">Loading delivery rates…</div>';
    try {
      shippingRates=await api('/shipping/admin/rates');
      $('shipping-rate-count').textContent=shippingRates.length+' configured rate(s)';
      if(!shippingRates.length){$('shipping-rate-list').innerHTML='<div class="empty-state"><strong>No delivery zones configured</strong>Add a country and state with a delivery method and fee. Checkout will remain unavailable for destinations without an active rate.</div>';return;}
      $('shipping-rate-list').innerHTML=shippingRates.map(rate=>{
        const destination=[rate.city,rate.state,rate.country].filter(Boolean).join(', ');
        const usable=rate.isActive&&rate.currency==='NGN';
        const statusLabel=!rate.isActive?'INACTIVE':usable?'ACTIVE':'EXCLUDED · NGN ONLY';
        return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(destination)+'</h3><p>'+escapeHtml(rate.methodName)+' · '+escapeHtml(rate.minDeliveryDays)+'–'+escapeHtml(rate.maxDeliveryDays)+' delivery days</p></div><span class="status-pill '+(usable?'status-active':'status-suspended')+'">'+statusLabel+'</span></div><div class="detail-grid"><div><span>Delivery fee</span><strong>'+escapeHtml(rate.currency)+' '+Number(rate.fee).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+'</strong></div><div><span>Coverage</span><strong>'+(rate.city?'City-specific':'Entire state')+'</strong></div><div><span>Updated</span><strong>'+escapeHtml(date(rate.updatedAt))+'</strong></div></div>'+(rate.isActive&&rate.currency!=='NGN'?'<p class="settings-help">This legacy rate is not offered at checkout. Edit it to save the same fee as NGN, or deactivate it.</p>':'')+'<div class="record-actions"><div class="action-buttons"><button class="secondary-button" type="button" data-shipping-edit="'+escapeHtml(rate.id)+'">Edit</button>'+(rate.isActive?'<button class="action-button danger" type="button" data-shipping-deactivate="'+escapeHtml(rate.id)+'">Deactivate</button>':'<button class="action-button" type="button" data-shipping-reactivate="'+escapeHtml(rate.id)+'">Reactivate</button>')+'</div></div></article>';
      }).join('');
    } catch(error) { $('shipping-rate-list').innerHTML='<div class="empty-state"><strong>Could not load delivery rates</strong>'+escapeHtml(error.message)+'</div>'; }
  }
  function resetShippingForm() {
    editingShippingRateId=null;
    $('shipping-rate-form').reset();
    $('shipping-country').value='Nigeria';$('shipping-min-days').value='1';$('shipping-max-days').value='5';$('shipping-currency').value='NGN';
    $('shipping-form-title').textContent='Add a delivery rate';
    $('save-shipping-rate').textContent='Save delivery rate';
    $('cancel-shipping-edit').hidden=true;
  }
  function editShippingRate(id) {
    const rate=shippingRates.find(item=>item.id===id);if(!rate)return;
    editingShippingRateId=id;
    $('shipping-country').value=rate.country;$('shipping-state').value=rate.state;$('shipping-city').value=rate.city||'';
    $('shipping-method').value=rate.methodName;$('shipping-fee').value=rate.fee;$('shipping-currency').value='NGN';
    $('shipping-min-days').value=rate.minDeliveryDays;$('shipping-max-days').value=rate.maxDeliveryDays;
    $('shipping-form-title').textContent='Edit delivery rate';$('save-shipping-rate').textContent='Update delivery rate';$('cancel-shipping-edit').hidden=false;
    $('shipping-rate-form').scrollIntoView({behavior:'smooth',block:'start'});
  }
  async function saveShippingRate(event) {
    event.preventDefault();
    const button=$('save-shipping-rate');button.disabled=true;
    try {
      const payload={country:$('shipping-country').value.trim(),state:$('shipping-state').value.trim(),city:$('shipping-city').value.trim()||undefined,methodName:$('shipping-method').value.trim(),fee:Number($('shipping-fee').value),currency:$('shipping-currency').value,minDeliveryDays:Number($('shipping-min-days').value),maxDeliveryDays:Number($('shipping-max-days').value),isActive:true};
      if(payload.minDeliveryDays>payload.maxDeliveryDays)throw new Error('Maximum delivery days must be greater than or equal to minimum delivery days.');
      const editing=editingShippingRateId;
      await api(editing?'/shipping/admin/rates/'+encodeURIComponent(editing):'/shipping/admin/rates',{method:editing?'PATCH':'POST',body:JSON.stringify(payload)});
      showMessage(editing?'Delivery rate updated.':'Delivery rate created.');
      resetShippingForm();await loadShippingRates();
    } catch(error){showMessage(error.message,true);}
    finally{button.disabled=false;}
  }
  async function deactivateShippingRate(id,reactivate=false) {
    const rate=shippingRates.find(item=>item.id===id);if(!rate)return;
    try {
      if(!reactivate && !window.confirm('Deactivate delivery for '+[rate.city,rate.state,rate.country].filter(Boolean).join(', ')+'? New checkouts will no longer be able to use this rate.'))return;
      const payload={country:rate.country,state:rate.state,city:rate.city||undefined,methodName:rate.methodName,fee:Number(rate.fee),currency:rate.currency,minDeliveryDays:rate.minDeliveryDays,maxDeliveryDays:rate.maxDeliveryDays,isActive:reactivate};
      await api('/shipping/admin/rates/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify(payload)});
      showMessage(reactivate?'Delivery rate reactivated.':'Delivery rate deactivated.');await loadShippingRates();
    } catch(error){showMessage(error.message,true);}
  }
  async function loadAgreementAcceptances() {
    const list=$('agreement-acceptance-list');
    list.innerHTML='<div class="loading-state">Loading agreement acceptance records…</div>';
    try {
      const params=new URLSearchParams({type:$('agreement-type').value,page:String(agreementPage),limit:'25'});
      const data=await api('/vendors/admin/agreement-acceptances?'+params.toString());
      agreementPages=data.pages||1;agreementPage=data.page||agreementPage;
      $('agreement-page-info').textContent='Page '+agreementPage+' of '+agreementPages+' · '+(data.total||0)+' records';
      $('agreement-prev').disabled=agreementPage<=1;$('agreement-next').disabled=agreementPage>=agreementPages;
      const labels={CUSTOMER_TERMS:'Customer Terms of Service',PRIVACY_POLICY:'Privacy Policy',VENDOR_AGREEMENT:'Seller Agreement'};
      $('agreement-totals').innerHTML=(data.totalsByAgreement||[]).map(item=>'<article class="metric-card"><span>'+escapeHtml(labels[item.agreementType]||item.agreementType)+' · '+escapeHtml(item.version)+'</span><strong>'+Number(item.count||0)+'</strong><small>Recorded acceptances</small></article>').join('')||'<div class="empty-state">No acceptance records have been recorded.</div>';
      if(!data.items?.length){list.innerHTML='<div class="empty-state">No acceptance records match this filter.</div>';return;}
      list.innerHTML=data.items.map(item=>{const user=item.user||{};const name=[user.firstName,user.lastName].filter(Boolean).join(' ')||'Account';return '<article class="record-card"><div class="record-main"><div><strong>'+escapeHtml(name)+'</strong><small>'+escapeHtml(user.email||'')+' · '+escapeHtml(user.role||'')+'</small></div><span class="status status-approved">'+escapeHtml(labels[item.agreementType]||item.agreementType)+' · '+escapeHtml(item.version)+'</span></div><div class="record-meta"><span>Accepted '+escapeHtml(date(item.acceptedAt))+'</span><span>Account ID: '+escapeHtml(user.id||'')+'</span></div></article>';}).join('');
    } catch(error) {list.innerHTML='<div class="empty-state">'+escapeHtml(error.message||'Unable to load acceptance records.')+'</div>';showMessage(error.message,true);}
  }


  async function loadLaunchReadiness() {
    const summary=$('launch-readiness-summary');
    const checks=$('launch-readiness-checks');
    if(!summary||!checks)return;
    summary.innerHTML='<div class="loading-state">Running marketplace readiness checks…</div>';
    checks.innerHTML='<div class="loading-state">Checking marketplace configuration…</div>';
    try {
      const report=await api('/store-settings/admin/launch-readiness');
      const status=report.overallStatus==='ready'?'Ready':report.overallStatus==='blocked'?'Blocked':'Attention required';
      const statusClassName=report.overallStatus==='ready'?'status-approved':report.overallStatus==='blocked'?'status-rejected':'status-pending';
      summary.innerHTML='<article class="metric-card highlight"><span>Overall status</span><strong><span class="status-pill '+statusClassName+'">'+status+'</span></strong><small>'+Number(report.summary?.readyChecks||0)+' checks ready of '+Number(report.summary?.totalChecks||0)+'</small></article>'+
        '<article class="metric-card"><span>Launch blockers</span><strong>'+Number(report.summary?.blockerChecks||0)+'</strong><small>Must be resolved before launch</small></article>'+
        '<article class="metric-card"><span>Items needing attention</span><strong>'+Number(report.summary?.attentionChecks||0)+'</strong><small>Configuration decisions or setup</small></article>';
      $('launch-readiness-supply').innerHTML=[['Approved sellers',report.supply?.approvedVendors],['Pending applications',report.supply?.pendingVendors],['Active products',report.supply?.activeProducts],['Recorded orders',report.supply?.totalOrders]].map(([label,value])=>'<div><span>'+escapeHtml(label)+'</span><strong>'+Number(value||0).toLocaleString()+'</strong></div>').join('');
      $('launch-readiness-delivery').innerHTML='<strong>'+Number(report.delivery?.activeRates||0)+' active delivery rate(s)</strong><p>'+escapeHtml((report.delivery?.states||[]).join(' · ')||'No state/region coverage configured.')+'</p><p>Countries covered: '+escapeHtml((report.delivery?.countries||[]).join(', ')||'None')+'</p>';
      $('launch-readiness-payments').innerHTML='<p>Available at checkout: <strong>'+escapeHtml((report.payments?.availableMethods||[]).join(', '))+'</strong></p><p>Paystack mode: '+escapeHtml(report.payments?.paystackMode||'not configured')+'</p><p>Sandbox credentials: '+(report.payments?.paystackTestConfigured?'Configured':'Not configured')+'</p><p>Live processing: '+(report.payments?.paystackLiveConfigured?'Enabled':'Not enabled')+'</p><p>Bank transfer: '+(report.payments?.bankTransferConfigured?'Configured':'Not configured')+'</p><p>Cash on delivery: '+(report.payments?.cashOnDeliveryAvailable?'Available':'Unavailable')+'</p>';
      $('launch-readiness-commission').innerHTML=report.commission?.configured?'<strong>'+Number(report.commission.percentage).toFixed(2)+'%</strong><p>Marketplace commission policy is configured.</p>':'<strong>Not configured</strong><p>No commission rate is assumed. Set the intended policy in Store Settings if platform fee revenue is required.</p>';
      $('launch-readiness-checked').textContent='Checked '+date(report.checkedAt);
      checks.innerHTML=(report.checks||[]).map(item=>{
        const cls=item.status==='ready'?'status-approved':item.status==='blocker'?'status-rejected':'status-pending';
        const label=item.status==='ready'?'Ready':item.status==='blocker'?'Blocker':'Attention';
        const destination={'approved-vendors':'vendors','active-products':'products','delivery-coverage':'shipping-rates','bank-transfer':'store-settings','commission-policy':'store-settings','settlement-ledger':'payments','support-contact':'support-contacts'}[item.id];
        return '<article class="record-card"><div class="record-heading"><div><strong>'+escapeHtml(item.label)+'</strong><p>'+escapeHtml(item.detail)+'</p></div><span class="status-pill '+cls+'">'+label+'</span></div>'+(item.action?'<p class="muted"><strong>Next action:</strong> '+escapeHtml(item.action)+'</p>':'')+(destination?'<div class="record-actions"><button type="button" class="secondary-button" data-readiness-page="'+destination+'">Open workspace →</button></div>':'')+'</article>';
      }).join('')||'<div class="empty-state">No readiness checks are available.</div>';
    } catch(error) {
      summary.innerHTML='<div class="empty-state"><strong>Unable to load launch readiness</strong>'+escapeHtml(error.message)+'</div>';
      checks.innerHTML='';
    }
  }

  let renderServices = [];
  let renderSelectedService = '';

  async function loadNexaMailAdmin() {
    const health=$('nexamail-health-status'), details=$('nexamail-health-details'), metrics=$('nexamail-metrics'), list=$('nexamail-message-list');
    health.textContent='Checking'; health.className='status-pill status-pending'; details.textContent='Checking NexaMail API, database and Postal transport…';
    metrics.innerHTML='<div class="loading-state">Loading NexaMail activity…</div>'; list.innerHTML='<div class="loading-state">Loading email logs…</div>';
    try {
      const [h,data]=await Promise.all([api('/admin/integrations/nexamail/health'),api('/admin/integrations/nexamail/overview')]);
      const healthy=h.status==='ok'; health.textContent=healthy?'Operational':'Attention required'; health.className='status-pill '+(healthy?'status-approved':'status-pending');
      details.textContent='API: '+(h.status||'unknown')+' · Database: '+(h.database||'unknown')+' · Postal transport: '+(h.postal||'unknown')+' · Queue worker: '+(h.queueWorker||'unknown');
      const counts=Object.fromEntries((data.summary||[]).map(x=>[x.status,Number(x.count||0)]));
      const cards=[['Queued',counts.queued||0],['Sending',counts.sending||0],['Sent to Postal',counts.sent||0],['Delivered',counts.delivered||0],['Delayed / held',(counts.delayed||0)+(counts.held||0)],['Failed',counts.failed||0]];
      metrics.innerHTML=cards.map(([label,value])=>'<article class="metric-card"><span>'+escapeHtml(label)+'</span><strong>'+value.toLocaleString()+'</strong><small>NexaMail message records</small></article>').join('');
      $('nexamail-total').textContent=Number(data.total||0).toLocaleString()+' total messages';
      const rows=data.recent||[];
      list.innerHTML=rows.length?rows.map(row=>'<article class="record-card"><div class="record-main"><strong>'+escapeHtml(row.subject||'(no subject)')+'</strong><span>'+escapeHtml(row.recipient||'')+' · '+date(row.created_at)+'</span><small>Status: '+escapeHtml(row.status)+' · Attempts: '+Number(row.attempts||0)+(row.last_error?' · '+escapeHtml(row.last_error):'')+'</small></div><div class="record-actions">'+(row.status==='failed'?'<button class="secondary-button" type="button" data-nexamail-retry="'+escapeHtml(row.id)+'">Retry failed message</button>':'<span class="status-pill '+statusClass(row.status)+'">'+escapeHtml(row.status)+'</span>')+'</div></article>').join(''):'<div class="empty-state">No NexaMail messages have been recorded yet.</div>';
    } catch(error) {
      health.textContent='Not connected'; health.className='status-pill status-pending'; details.textContent=error.message||'NexaMail management is not configured.';
      metrics.innerHTML='<div class="empty-state">NexaMail monitoring is unavailable until the independent service and its admin connection are configured.</div>';
      list.innerHTML='<div class="empty-state">No email logs can be loaded while NexaMail is disconnected.</div>';
    }
  }
  async function retryNexaMailMessage(id,button) {
    if(!id||!confirm('Retry this failed transactional email?')) return;
    button.disabled=true; button.textContent='Queuing…';
    try { await api('/admin/integrations/nexamail/messages/'+encodeURIComponent(id)+'/retry',{method:'POST'}); showMessage('The failed message has been queued for another delivery attempt.'); await loadNexaMailAdmin(); }
    catch(error) { showMessage(error.message||'The message could not be retried.',true); button.disabled=false; button.textContent='Retry failed message'; }
  }

  async function loadRenderEnvironmentManager() {
    try {
      const status=await api('/admin/integrations/render/status');
      const badge=$('render-connection-status');
      badge.textContent=status.connected?'Connected':'Not connected';
      badge.className='status-pill '+(status.connected?'status-approved':'status-pending');
      $('render-connection-help').textContent=status.connected?'Connection encrypted · Connected '+date(status.connectedAt):'Generate a restricted API key in Render Account Settings, then connect it here once.';
      $('render-connection-form').hidden=status.connected;
      $('disconnect-render').hidden=!status.connected;
      if(!status.connected) {
        $('render-service-select').innerHTML='<option value="">Connect Render first</option>';
        $('render-service-select').disabled=true;$('save-render-env').disabled=true;$('deploy-render-service').disabled=true;
        $('render-env-list').innerHTML='<div class="empty-state">Connect Render to view service variables.</div>';
        $('render-variable-count').textContent='Not connected';
        return;
      }
      await loadRenderServices();
    } catch(error) { showMessage(error.message||'Unable to load Render connection.',true); }
  }

  async function loadRenderServices() {
    const result=await api('/admin/integrations/render/services');
    renderServices=result.services||[];
    const select=$('render-service-select');
    select.innerHTML=renderServices.map(service=>'<option value="'+escapeHtml(service.id)+'">'+escapeHtml(service.name)+'</option>').join('');
    if(renderSelectedService&&renderServices.some(service=>service.id===renderSelectedService))select.value=renderSelectedService;
    renderSelectedService=select.value||'';
    select.disabled=!renderServices.length;
    $('save-render-env').disabled=!renderSelectedService;
    $('deploy-render-service').disabled=!renderSelectedService;
    renderVariableList();
  }

  function renderVariableList() {
    const service=renderServices.find(item=>item.id===renderSelectedService);
    const list=$('render-env-list');
    if(!service) {list.innerHTML='<div class="empty-state">Select a service to view its variables.</div>';$('render-variable-count').textContent='0 variables';return;}
    if(service.error) {list.innerHTML='<div class="empty-state">'+escapeHtml(service.error)+'</div>';$('render-variable-count').textContent='Unavailable';return;}
    const keys=service.variables||[];
    $('render-variable-count').textContent=keys.length+' variable'+(keys.length===1?'':'s');
    list.innerHTML=keys.length?keys.map(key=>'<div class="render-env-row"><div><strong>'+escapeHtml(key)+'</strong><small>Value hidden for security</small></div><span class="render-env-mask" aria-label="Secret value hidden">••••••••••</span><button class="secondary-button danger-button" type="button" data-env-delete="'+escapeHtml(key)+'">Remove</button></div>').join(''):'<div class="empty-state">No direct environment variables found for this service.</div>';
  }

  async function saveRenderConnection(event) {
    event.preventDefault();
    const button=$('save-render-connection');button.disabled=true;button.textContent='Securing connection…';
    try {
      await api('/admin/integrations/render/connection',{method:'PUT',body:JSON.stringify({apiKey:$('render-api-key').value.trim()})});
      $('render-api-key').value='';
      showMessage('Render connected securely.');await loadRenderEnvironmentManager();
    } catch(error) {showMessage(error.message||'Unable to connect Render.',true);}
    finally {button.disabled=false;button.textContent='Connect Render securely';}
  }

  async function disconnectRender() {
    if(!confirm('Disconnect Render? Existing service variables will remain unchanged.'))return;
    try {await api('/admin/integrations/render/connection',{method:'DELETE'});renderServices=[];renderSelectedService='';showMessage('Render connection removed.');await loadRenderEnvironmentManager();}
    catch(error){showMessage(error.message||'Unable to disconnect Render.',true);}
  }

  async function saveRenderVariable(event) {
    event.preventDefault();
    const key=$('render-env-key').value.trim(),value=$('render-env-value').value;
    const button=$('save-render-env');button.disabled=true;button.textContent='Saving…';
    try {
      await api('/admin/integrations/render/services/'+encodeURIComponent(renderSelectedService)+'/env-vars/'+encodeURIComponent(key),{method:'PUT',body:JSON.stringify({value,deploy:$('render-env-deploy').checked})});
      $('render-env-value').value='';$('render-env-key').value='';
      showMessage($('render-env-deploy').checked?'Variable saved and service deployment started.':'Variable saved; deploy the service to apply it.');
      await loadRenderServices();
    } catch(error) {showMessage(error.message||'Unable to save environment variable.',true);}
    finally {button.disabled=!renderSelectedService;button.textContent='Save environment variable';}
  }

  async function removeRenderVariable(key) {
    if(!confirm('Remove '+key+' from this Render service? This may affect service availability.'))return;
    try {
      await api('/admin/integrations/render/services/'+encodeURIComponent(renderSelectedService)+'/env-vars/'+encodeURIComponent(key),{method:'DELETE'});
      showMessage(key+' removed. Deploy the service to apply the change.');await loadRenderServices();
    } catch(error){showMessage(error.message||'Unable to remove environment variable.',true);}
  }

  async function deployRenderService() {
    if(!renderSelectedService||!confirm('Deploy the selected NexaMarket service now?'))return;
    const button=$('deploy-render-service');button.disabled=true;
    try {await api('/admin/integrations/render/services/'+encodeURIComponent(renderSelectedService)+'/deploy',{method:'POST',body:'{}'});showMessage('Service deployment has been requested.');}
    catch(error){showMessage(error.message||'Unable to deploy service.',true);}
    finally {button.disabled=false;}
  }

  async function loadRewardsProgram() {
    const status=$('rewards-program-updated');
    status.textContent='Loading programme settings…';
    try {
      const p=await api('/rewards/admin/program');
      $('rewards-program-active').checked=Boolean(p.isActive);
      $('rewards-points-per-hundred').value=String(p.pointsPerHundredNaira??1);
      $('rewards-referrer-bonus').value=String(p.referrerBonusPoints??0);
      $('rewards-referred-bonus').value=String(p.referredBonusPoints??0);
      $('rewards-redemption-enabled').checked=Boolean(p.redemptionEnabled);
      $('rewards-points-per-naira').value=String(p.pointsPerNaira??0);
      $('rewards-minimum-redemption').value=String(p.minimumRedemptionPoints??1000);
      $('rewards-maximum-percent').value=String(p.maximumRedemptionPercent??20);
      status.textContent=p.updatedAt?'Last updated '+date(p.updatedAt):'Programme has not been configured.';
    } catch(error) { status.textContent='Unable to load programme settings.';showMessage(error.message||'Unable to load rewards settings.',true); }
  }
  async function saveRewardsProgram(event) {
    event.preventDefault();
    const button=$('save-rewards-program');button.disabled=true;
    try {
      const payload={
        isActive:$('rewards-program-active').checked,
        pointsPerHundredNaira:Number($('rewards-points-per-hundred').value),
        referrerBonusPoints:Number($('rewards-referrer-bonus').value),
        referredBonusPoints:Number($('rewards-referred-bonus').value),
        redemptionEnabled:$('rewards-redemption-enabled').checked,
        pointsPerNaira:Number($('rewards-points-per-naira').value),
        minimumRedemptionPoints:Number($('rewards-minimum-redemption').value),
        maximumRedemptionPercent:Number($('rewards-maximum-percent').value)
      };
      for(const [key,value] of Object.entries(payload))if(typeof value==='number'&&(!Number.isSafeInteger(value)||value<0))throw new Error('All reward values must be non-negative whole numbers.');
      if(payload.maximumRedemptionPercent>100)throw new Error('Maximum order discount cannot exceed 100%.');
      if(payload.redemptionEnabled&&(payload.pointsPerNaira<1||payload.minimumRedemptionPoints<1||payload.maximumRedemptionPercent<1))throw new Error('Set a positive points-per-₦1 rate, minimum redemption and maximum discount before enabling redemption.');
      
      const saved=await api('/rewards/admin/program',{method:'PATCH',body:JSON.stringify(payload)});
      $('rewards-program-updated').textContent='Last updated '+date(saved.updatedAt);
      showMessage('Loyalty and referral programme settings saved.');
    } catch(error) {showMessage(error.message||'Unable to save rewards settings.',true);}
    finally {button.disabled=false;}
  }

  async function loadStoreSettings() {
    try {
      const settings=await api('/store-settings/admin');
      storeSettings=settings;
      $('store-name').value=settings.storeName||'NexaMarket';
      $('store-tagline').value=settings.tagline||'';
      $('store-description').value=settings.description||'';
      $('store-logo-url').value=settings.logoUrl||'';
      $('store-announcement').value=settings.announcement||'';
      $('store-bank-name').value=settings.bankName||'';
      $('store-bank-account-name').value=settings.bankAccountName||'';
      $('store-bank-account-number').value=settings.bankAccountNumber||'';
      $('store-bank-instructions').value=settings.bankTransferInstructions||'';
      $('store-commission-percent').value=settings.platformCommissionPercent==null?'':String(settings.platformCommissionPercent);
      $('store-settings-updated').textContent=settings.updatedAt?'Last updated '+date(settings.updatedAt):'Settings have not been customised yet.';
    } catch(error) { showMessage(error.message,true); }
  }
  async function saveStoreSettings(event) {
    event.preventDefault();
    const button=$('save-store-settings'); button.disabled=true;
    try {
      const payload={storeName:$('store-name').value.trim(),tagline:$('store-tagline').value.trim(),description:$('store-description').value.trim()||null,logoUrl:$('store-logo-url').value.trim()||null,announcement:$('store-announcement').value.trim()||null,bankName:$('store-bank-name').value.trim()||null,bankAccountName:$('store-bank-account-name').value.trim()||null,bankAccountNumber:$('store-bank-account-number').value.trim()||null,bankTransferInstructions:$('store-bank-instructions').value.trim()||null,platformCommissionPercent:$('store-commission-percent').value.trim()===''?null:Number($('store-commission-percent').value)};
      if(payload.storeName.length<2) throw new Error('Store name must contain at least 2 characters.');
      if(payload.platformCommissionPercent!==null&&(!Number.isFinite(payload.platformCommissionPercent)||payload.platformCommissionPercent<0||payload.platformCommissionPercent>100||Math.round(payload.platformCommissionPercent*100)!==payload.platformCommissionPercent*100)) throw new Error('Seller commission must be between 0 and 100 with no more than 2 decimal places.');
      if(payload.logoUrl && new URL(payload.logoUrl).protocol!=='https:') throw new Error('The store logo URL must use HTTPS.');
      const settings=await api('/store-settings/admin',{method:'PATCH',body:JSON.stringify(payload)});
      storeSettings=settings; $('store-settings-updated').textContent='Last updated '+date(settings.updatedAt);
      showMessage('Storefront settings saved successfully.');
    } catch(error) { showMessage(error.message||'Unable to save storefront settings.',true); }
    finally { button.disabled=false; }
  }

  async function loadSupportContactSettings() {
    const email=$('support-contact-email'), phone=$('support-contact-phone'), updated=$('support-contact-updated');
    updated.textContent='Loading saved contact settings…';
    try {
      const settings=await api('/store-settings/admin');
      storeSettings=settings;
      email.value=settings.supportEmail||'';
      phone.value=settings.supportPhone||'';
      updated.textContent=settings.updatedAt?'Last updated '+date(settings.updatedAt):'No support contacts have been configured yet.';
    } catch(error) {
      updated.textContent='Unable to load support contacts.';
      showMessage(error.message,true);
    }
  }
  async function saveSupportContactSettings(event) {
    event.preventDefault();
    const button=$('save-support-contacts');
    const email=$('support-contact-email').value.trim();
    const phone=$('support-contact-phone').value.trim();
    if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {showMessage('Enter a valid support email address.',true);return;}
    if(phone && !/^\+?[0-9][0-9\s().-]{6,38}$/.test(phone)) {showMessage('Enter a valid support phone number, including its country code where applicable.',true);return;}
    if(!storeSettings) {showMessage('Refresh the saved support settings before updating them.',true);return;}
    button.disabled=true;
    try {
      const settings=await api('/store-settings/admin',{method:'PATCH',body:JSON.stringify({
        storeName:storeSettings.storeName||'NexaMarket',
        tagline:storeSettings.tagline||'Discover products from independent sellers',
        supportEmail:email||null,
        supportPhone:phone||null
      })});
      storeSettings=settings;
      $('support-contact-updated').textContent='Last updated '+date(settings.updatedAt);
      showMessage('Customer support contact settings saved and published.');
    } catch(error) {showMessage(error.message||'Unable to save support contacts.',true);}
    finally {button.disabled=false;}
  }

  async function loadSettlementReconciliation() {
    const list=$('settlement-reconciliation-list');
    if(!list)return;
    list.innerHTML='<div class="loading-state">Checking successful payments…</div>';
    try {
      const result=await api('/payments/admin/ledger-reconciliation');
      const payments=Array.isArray(result?.payments)?result.payments:[];
      const warning=result?.commissionConfigured
        ? '<p class="settings-help">Commission policy: <strong>'+Number(result.commissionPercent).toFixed(2)+'%</strong>. Reconciliation writes only missing, idempotent seller-ledger entries.</p>'
        : '<p class="settings-help"><strong>Commission policy is not configured.</strong> Set the approved percentage in Storefront Settings before posting any seller-ledger entries.</p>';
      if(!payments.length) {
        list.innerHTML=warning+'<div class="empty-state"><strong>No successful payments are missing seller-ledger entries</strong>Every successful payment with active seller allocations is represented in the seller ledger.</div>';
        return;
      }
      list.innerHTML=warning+payments.map(payment=>{
        const order=payment.order||{};
        const sellers=(order.vendorOrders||[]).map(group=>'<div><span>'+escapeHtml(group.vendor?.name||'Seller')+'</span><strong>'+money(group.subtotal)+'</strong></div>').join('');
        return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(order.orderNumber||'Order')+'</h3><p>'+escapeHtml(payment.provider||'Payment')+' · verified '+escapeHtml(date(payment.verifiedAt||payment.createdAt))+'</p></div><span class="status-pill status-pending">Ledger missing</span></div><div class="order-total"><span>Verified payment amount</span><strong>'+money(payment.amount)+'</strong></div><div class="detail-grid">'+sellers+'</div><div class="action-buttons"><button class="primary-button" type="button" data-settlement-reconcile="'+escapeHtml(payment.id)+'" '+(result.commissionConfigured?'':'disabled')+'>Post missing seller-ledger entries</button></div></article>';
      }).join('');
    } catch(error) {
      list.innerHTML='<div class="empty-state"><strong>Unable to load settlement reconciliation</strong>'+escapeHtml(error.message)+'</div>';
    }
  }

  async function reconcileSettlementLedger(id) {
    const button=document.querySelector('[data-settlement-reconcile="'+CSS.escape(id)+'"]');
    if(!confirm('Post the missing seller credit and marketplace commission entries for this already verified payment? This records ledger entries only; it does not transfer funds.'))return;
    if(button)button.disabled=true;
    try {
      const result=await api('/payments/admin/'+encodeURIComponent(id)+'/reconcile-ledger',{method:'POST'});
      showMessage(result.createdEntries>0?'Posted '+result.createdEntries+' seller-ledger entries. No funds were transferred.':'Ledger entries already existed; no duplicates were created.');
      await loadSettlementReconciliation();
    } catch(error) {
      showMessage(error.message||'Unable to reconcile seller ledger entries.',true);
      if(button)button.disabled=false;
    }
  }

  async function loadStalePaystackPayments() {
    const list=$('stale-paystack-list');
    if(!list)return;
    list.innerHTML='<div class="loading-state">Checking stale Paystack payments…</div>';
    try {
      const result=await api('/payments/admin/stale-paystack');
      const payments=Array.isArray(result?.payments)?result.payments:[];
      if(!payments.length) {
        list.innerHTML='<div class="empty-state"><strong>No stale Paystack payments found</strong>Unresolved Paystack payments older than 24 hours will appear here.</div>';
        return;
      }
      list.innerHTML=payments.map(payment=>{
        const ageHours=Math.max(0,Math.floor((Date.now()-new Date(payment.createdAt).getTime())/3600000));
        return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(payment.order?.orderNumber||'Order')+'</h3><p>Created '+escapeHtml(date(payment.createdAt))+' · '+ageHours+' hours unresolved</p></div><span class="status-pill status-pending">'+escapeHtml(payment.status)+'</span></div><div class="order-total"><span>Payment amount</span><strong>'+money(payment.amount)+'</strong></div><p class="settings-help">The provider reference remains private. Verification checks the original reference and amount against Paystack before changing marketplace records.</p><div class="action-buttons"><button class="primary-button" type="button" data-stale-paystack-verify="'+escapeHtml(payment.id)+'">Verify with Paystack</button></div></article>';
      }).join('');
    } catch(error) {
      list.innerHTML='<div class="empty-state"><strong>Unable to load stale Paystack payments</strong>'+escapeHtml(error.message)+'</div>';
    }
  }

  async function verifyStalePaystackPayment(id) {
    const button=document.querySelector('[data-stale-paystack-verify="'+CSS.escape(id)+'"]');
    if(!confirm('Verify this payment directly with Paystack? If Paystack confirms success, NexaMarket will reconcile the payment, order and seller ledger. This does not initiate a bank transfer.'))return;
    if(button)button.disabled=true;
    try {
      const result=await api('/payments/admin/stale-paystack/'+encodeURIComponent(id)+'/verify',{method:'POST'});
      showMessage(result.verified
        ? 'Paystack confirmed the payment. Marketplace payment and order records were reconciled.'
        : 'Paystack currently reports '+String(result.providerStatus||'an unresolved status')+'. No marketplace payment state was changed.');
      await Promise.all([loadStalePaystackPayments(),loadSettlementReconciliation(),loadManualPayments()]);
    } catch(error) {
      showMessage(error.message||'Unable to verify the stale Paystack payment.',true);
      if(button)button.disabled=false;
    }
  }

  async function loadManualPayments() {
    const list=$('manual-payment-list'); list.innerHTML='<div class="loading-state">Loading manual payments…</div>';
    try {
      manualPayments=await api('/payments/admin/manual');
      if(!Array.isArray(manualPayments)||!manualPayments.length){list.innerHTML='<div class="empty-state"><strong>No manual payments awaiting review</strong>New bank transfer references and COD orders awaiting cash confirmation will appear here.</div>';return;}
      list.innerHTML=manualPayments.map(payment=>{
        const order=payment.order||{}, customer=order.customer||{};
        const name=[customer.firstName,customer.lastName].filter(Boolean).join(' ')||'Customer';
        const bank=payment.provider==='BANK_TRANSFER';
        const details=bank?'<div class="detail-grid"><div><span>Transfer reference</span><strong>'+escapeHtml(payment.transferReference||'Not submitted')+'</strong></div><div><span>Verification state</span><strong>Awaiting independent bank confirmation</strong></div></div>':'<div class="detail-grid"><div><span>Cash collection</span><strong>Awaiting delivery and admin confirmation</strong></div><div><span>Verification rule</span><strong>All seller groups must be marked delivered</strong></div></div>';
        const canConfirm=bank?Boolean(payment.transferReference):Boolean(order.vendorOrders?.length)&&order.vendorOrders.every(group=>group.status==='DELIVERED');
        return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(order.orderNumber||'Order')+'</h3><p>'+escapeHtml(name)+' · '+escapeHtml(customer.email||'')+' · '+escapeHtml(date(payment.createdAt))+'</p></div><span class="status-pill status-pending">'+escapeHtml(payment.provider)+'</span></div><div class="order-total"><span>Order amount</span><strong>'+money(payment.amount)+'</strong></div>'+details+'<div class="action-buttons"><button class="primary-button" type="button" data-manual-payment-confirm="'+escapeHtml(payment.id)+'" '+(canConfirm?'':'disabled')+'>'+ (pendingManualConfirmId===payment.id?'Click again to confirm receipt':bank?'Review & confirm bank transfer':'Review & confirm cash collected') +'</button></div></article>';
      }).join('');
    } catch(error){list.innerHTML='<div class="empty-state"><strong>Unable to load manual payments</strong>'+escapeHtml(error.message)+'</div>';}
  }

  async function loadPayoutRequests() {
    const list=$('payout-request-list');
    if(!list)return;
    list.innerHTML='<div class="loading-state">Loading seller payout requests…</div>';
    const status=$('payout-status').value||'ALL';
    try {
      const data=await api('/vendors/admin/payouts?status='+encodeURIComponent(status));
      try {
        const readiness=await api('/store-settings/admin/launch-readiness');
        paystackLiveEnabled=readiness.payments?.paystackLiveConfigured===true;
      } catch { paystackLiveEnabled=false; }
      payoutRequests=Array.isArray(data)?data:[];
      renderPayoutRequests();
      await loadSettlementEligibility();
    } catch(error) {
      list.innerHTML='<div class="empty-state"><strong>Unable to load payout requests</strong>'+escapeHtml(error.message)+'</div>';
    }
  }

  async function loadSettlementEligibility() {
    const panel=$('settlement-eligibility-overview');
    if(!panel)return;
    panel.innerHTML='<div class="loading-state">Loading read-only settlement eligibility…</div>';
    try {
      const data=await api('/vendors/admin/payouts/eligibility');
      const sellers=Array.isArray(data.sellers)?data.sellers:[];
      panel.innerHTML='<div class="section-heading"><div><div class="eyebrow">READ-ONLY SETTLEMENT CONTROL</div><h2>Eligible seller balances</h2></div><span class="settings-help">Post-delivery hold: '+escapeHtml(data.holdHours)+' hours</span></div>'+
        '<div class="metric-grid"><article class="metric-card"><span>Approved sellers</span><strong>'+Number(data.sellerCount||0)+'</strong></article><article class="metric-card"><span>Eligible shipments</span><strong>'+Number(data.eligibleShipmentCount||0)+'</strong></article><article class="metric-card"><span>Eligible amount</span><strong>'+money(data.eligibleAmount)+'</strong></article></div>'+
        (sellers.length?'<div class="record-list">'+sellers.map(seller=>'<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(seller.vendorName)+'</h3><p>'+Number(seller.eligibleCount||0)+' eligible shipment(s)</p></div><strong>'+money(seller.eligibleAmount)+'</strong></div><div class="detail-grid"><div><span>Available to request</span><strong>'+money(seller.availableToRequest)+'</strong></div><div><span>Reserved in open requests</span><strong>'+money(seller.reserved)+'</strong></div></div></article>').join('')+'</div>':'<div class="empty-state">No approved sellers found.</div>')+
        '<p class="settings-help">'+escapeHtml(data.note||'Read-only overview. No money movement is performed.')+'</p>';
    } catch(error) {
      panel.innerHTML='<div class="empty-state"><strong>Eligibility overview unavailable</strong>'+escapeHtml(error.message)+'</div>';
    }
  }

  function renderPayoutRequests() {
    const list=$('payout-request-list');
    if(!payoutRequests.length) {
      list.innerHTML='<div class="empty-state"><strong>No payout requests found</strong>Seller requests will appear here after an approved seller submits a payout request.</div>';
      return;
    }
    list.innerHTML=payoutRequests.map(request=>{
      const vendor=request.vendor||{}, owner=vendor.owner||{};
      const history=(request.histories||[]).map(item=>'<div class="detail-grid"><div><span>'+escapeHtml(item.toStatus.replaceAll('_',' '))+' · '+escapeHtml(date(item.createdAt))+'</span><strong>'+escapeHtml(item.note||'Status updated')+'</strong></div></div>').join('');
      let actions='';
      if(request.status==='REQUESTED') {
        actions='<div class="action-buttons"><button class="primary-button" data-payout-action="approve" data-id="'+escapeHtml(request.id)+'">Approve request</button><button class="action-button danger" data-payout-action="reject" data-id="'+escapeHtml(request.id)+'">Decline</button><button class="secondary-button" data-payout-action="cancel" data-id="'+escapeHtml(request.id)+'">Cancel</button></div>';
      } else if(request.status==='APPROVED') {
        const transferStatus=request.transferStatus||'NOT_STARTED';
        const transferInfo=request.transferReference?'<div class="detail-grid"><div><span>Paystack transfer status</span><strong>'+escapeHtml(transferStatus.replaceAll('_',' '))+'</strong></div><div><span>Paystack reference</span><strong>'+escapeHtml(request.transferReference)+'</strong></div><div><span>Provider transfer code</span><strong>'+escapeHtml(request.transferCode||'—')+'</strong></div></div>'+(request.transferFailureReason?'<p class="settings-help">'+escapeHtml(request.transferFailureReason)+'</p>':''):'';
        let paystackAction='';
        if(!paystackLiveEnabled)paystackAction='<button class="secondary-button" type="button" disabled>Paystack transfers disabled in test mode</button>';
        else if(transferStatus==='OTP_REQUIRED')paystackAction='<button class="primary-button" data-payout-action="otp" data-id="'+escapeHtml(request.id)+'">Enter Paystack OTP</button><button class="secondary-button" data-payout-action="verify" data-id="'+escapeHtml(request.id)+'">Verify status</button>';
        else if(transferStatus==='UNKNOWN')paystackAction='<button class="primary-button" data-payout-action="verify" data-id="'+escapeHtml(request.id)+'">Verify Paystack transfer</button><button class="secondary-button" data-payout-action="paystack" data-id="'+escapeHtml(request.id)+'">Retry same reference</button>';
        else if(['PENDING','INITIATING','FINALIZING'].includes(transferStatus))paystackAction='<button class="primary-button" data-payout-action="verify" data-id="'+escapeHtml(request.id)+'">Verify Paystack transfer</button>';
        else paystackAction='<button class="primary-button" data-payout-action="paystack" data-id="'+escapeHtml(request.id)+'">Send with Paystack</button>';
        const transferActive=['PENDING','INITIATING','OTP_REQUIRED','FINALIZING','UNKNOWN'].includes(transferStatus);
        const externalAction=transferActive?'':'<button class="secondary-button" data-payout-action="paid" data-id="'+escapeHtml(request.id)+'">Record external settlement</button>';
        const cancelAction=transferActive?'':'<button class="secondary-button" data-payout-action="cancel" data-id="'+escapeHtml(request.id)+'">Cancel approval</button>';
        actions='<div class="action-buttons">'+paystackAction+externalAction+cancelAction+'</div>'+transferInfo+'<p class="settings-help">'+(paystackLiveEnabled?'Paystack transfers use marketplace Paystack balance only. Only start a transfer after checking the recipient and amount.':'Paystack is in test mode; bank verification and live transfers are disabled. Use the external bank process for any separately completed bank settlement.')+' Bank-transfer collections must be settled through the external bank process.</p>';
      }
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(vendor.name||'Seller')+'</h3><p>'+escapeHtml([owner.firstName,owner.lastName].filter(Boolean).join(' ')||'')+' · '+escapeHtml(owner.email||'')+' · '+escapeHtml(date(request.createdAt))+'</p></div><span class="status-pill '+statusClass(request.status)+'">'+escapeHtml(request.status.replaceAll('_',' '))+'</span></div><div class="order-total"><span>Requested settlement</span><strong>'+money(request.amount)+'</strong></div><div class="detail-grid"><div><span>Verified bank account</span><strong>'+escapeHtml(request.bankName)+' · '+escapeHtml(request.accountName)+'</strong></div><div><span>Account ending</span><strong>•••• '+escapeHtml(request.accountNumberLast4)+'</strong></div><div><span>External reference</span><strong>'+escapeHtml(request.externalReference||'Not settled')+'</strong></div><div><span>Reviewed by</span><strong>'+escapeHtml(request.reviewedById||'Awaiting review')+'</strong></div></div>'+(request.reviewNote?'<p class="settings-help">Admin note: '+escapeHtml(request.reviewNote)+'</p>':'')+actions+(history?'<details class="record-actions"><summary>View payout audit history</summary>'+history+'</details>':'')+'</article>';
    }).join('');
  }

  async function payoutAction(id, action) {
    const request=payoutRequests.find(item=>item.id===id);
    if(!request)return;
    let path='/vendors/admin/payouts/'+encodeURIComponent(id)+'/'+action;
    let method='PATCH';
    let payload=null;
    if(action==='approve') {
      if(!confirm('Approve this seller payout request? This reserves the funds but does not send money.'))return;
    } else if(action==='reject') {
      const note=prompt('Enter the reason for declining this payout request:');
      if(!note||note.trim().length<5)return;
      payload={note:note.trim()};
    } else if(action==='cancel') {
      const note=prompt('Enter the reason for cancelling this unsettled payout request:');
      if(!note||note.trim().length<5)return;
      payload={note:note.trim()};
    } else if(action==='paid') {
      if(!confirm('Confirm that the bank transfer has already been completed outside NexaMarket.'))return;
      const externalReference=prompt('Enter the external bank transfer reference:');
      if(!externalReference||externalReference.trim().length<5)return;
      const note=prompt('Add the settlement note (bank / date / reconciliation details):');
      if(!note||note.trim().length<5)return;
      payload={externalReference:externalReference.trim(),note:note.trim()};
    } else if(action==='paystack') {
      if(!confirm('This will immediately instruct Paystack to transfer NGN '+Number(request.amount).toLocaleString('en-NG',{minimumFractionDigits:2})+' from the marketplace Paystack balance to '+request.accountName+' at '+request.bankName+' (•••• '+request.accountNumberLast4+'). Continue?'))return;
      path='/vendors/admin/payouts/'+encodeURIComponent(id)+'/paystack-transfer';
      method='POST';
    } else if(action==='otp') {
      const otp=prompt('Enter the Paystack transfer approval OTP sent to the marketplace account owner. The code is sent directly to Paystack and is not stored.');
      if(!otp||!/^[0-9]{4,10}$/.test(otp.trim()))return;
      path='/vendors/admin/payouts/'+encodeURIComponent(id)+'/paystack-transfer/finalize';
      method='POST';
      payload={otp:otp.trim()};
    } else if(action==='verify') {
      path='/vendors/admin/payouts/'+encodeURIComponent(id)+'/paystack-transfer/verify';
      method='POST';
      if(!confirm('Check the latest status of this exact Paystack transfer reference?'))return;
    } else return;
    const buttons=document.querySelectorAll('[data-payout-action][data-id="'+CSS.escape(id)+'"]');
    buttons.forEach(button=>button.disabled=true);
    try {
      const result=await api(path,{method,...(payload?{body:JSON.stringify(payload)}:{})});
      if(action==='paystack'&&result.transferStatus==='OTP_REQUIRED')showMessage('Paystack requires OTP approval. Complete the transfer using the OTP action.');
      else if(action==='paystack'&&result.transferStatus==='PENDING')showMessage('Paystack accepted the transfer. NexaMarket will wait for a verified final status.');
      else if(action==='verify'&&result.transferStatus==='PENDING')showMessage('The transfer is still processing. It has not been marked paid.');
      else if(action==='verify'&&result.transferStatus==='UNKNOWN')showMessage('Paystack has not returned a conclusive status. Do not start a new transfer; verify this reference again.',true);
      else if(action==='paid')showMessage('External settlement recorded in the seller ledger.');
      else if(action==='verify'&&result.paid)showMessage('Paystack confirmed the transfer as successful.');
      else showMessage(result.message||'Payout request updated.');
      await loadPayoutRequests();
    } catch(error) {
      showMessage(error.message||'Unable to update payout request.',true);
      buttons.forEach(button=>button.disabled=false);
    }
  }


  async function exportAdminLedger() {
    const button=$('export-ledger');
    if(button)button.disabled=true;
    try {
      const all=[];
      const params=new URLSearchParams({page:'1',limit:'100'});
      const entryType=$('ledger-entry-type').value;
      const vendorId=$('ledger-vendor-id').value.trim();
      if(entryType)params.set('entryType',entryType);
      if(vendorId)params.set('vendorId',vendorId);
      const first=await api('/vendors/admin/ledger?'+params.toString());
      all.push(...(Array.isArray(first.items)?first.items:[]));
      const pages=Math.max(1,Number(first.pages||1));
      for(let page=2;page<=pages;page++){
        params.set('page',String(page));
        const next=await api('/vendors/admin/ledger?'+params.toString());
        all.push(...(Array.isArray(next.items)?next.items:[]));
      }
      const columns=['Created at (UTC)','Entry ID','Entry type','Vendor ID','Vendor name','Order number','Vendor order status','Amount','Currency','Payment provider','Payment reference','Description'];
      const cell=value=>'"'+String(value??'').replace(/"/g,'""')+'"';
      const rows=all.map(entry=>[new Date(entry.createdAt).toISOString(),entry.id,entry.entryType,entry.vendor?.id,entry.vendor?.name,entry.order?.orderNumber,entry.vendorOrder?.status,Number(entry.amount).toFixed(2),entry.currency,entry.payment?.provider,entry.payment?.providerRef,entry.description]);
      const blob=new Blob([[columns,...rows].map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8;'});
      const url=URL.createObjectURL(blob),anchor=document.createElement('a');
      anchor.href=url;anchor.download='nexamarket-admin-ledger-'+new Date().toISOString().slice(0,10)+'.csv';anchor.click();
      URL.revokeObjectURL(url);
      showMessage('Exported '+all.length+' ledger entries.');
    } catch(error) {
      showMessage(error.message||'Unable to export ledger.',true);
    } finally {
      if(button)button.disabled=false;
    }
  }

  async function loadAdminLedger() {
    const list=$('ledger-list'), summary=$('ledger-summary');
    if(!list||!summary)return;
    list.innerHTML='<div class="loading-state">Loading immutable ledger entries…</div>';
    summary.innerHTML='<div class="loading-state">Loading ledger totals…</div>';
    const params=new URLSearchParams({page:String(ledgerPage),limit:'25'});
    const entryType=$('ledger-entry-type').value;
    const vendorId=$('ledger-vendor-id').value.trim();
    if(entryType)params.set('entryType',entryType);
    if(vendorId)params.set('vendorId',vendorId);
    try {
      const [data,reconciliation]=await Promise.all([
        api('/vendors/admin/ledger?'+params.toString()),
        api('/vendors/admin/financial-summary')
      ]);
      ledgerEntries=Array.isArray(data.items)?data.items:[];
      ledgerTotals=Array.isArray(data.totalsByType)?data.totalsByType:[];
      ledgerPages=Math.max(1,Number(data.pages||1));
      const countByType=new Map(ledgerTotals.map(item=>[item.entryType,item]));
      const types=['SELLER_CREDIT','MARKETPLACE_COMMISSION','ADJUSTMENT_CREDIT','ADJUSTMENT_DEBIT','REFUND_REVERSAL','SELLER_PAYOUT','PAYOUT_REVERSAL'];
      summary.innerHTML=types.map(type=>{
        const item=countByType.get(type)||{amount:0,count:0};
        const label=type.replaceAll('_',' ').toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
        return '<article class="metric-card"><span>'+escapeHtml(label)+'</span><strong>'+money(item.amount)+'</strong><small>'+Number(item.count||0)+' immutable entries</small></article>';
      }).join('');
      const payoutSummary=$('ledger-payout-summary');
      if(payoutSummary){
        const payoutTypes=['REQUESTED','APPROVED','PAID','REJECTED','CANCELLED'];
        const payoutMap=new Map((reconciliation.payoutRequestsByStatus||[]).map(item=>[item.status,item]));
        payoutSummary.innerHTML=payoutTypes.map(status=>{
          const item=payoutMap.get(status)||{count:0,requestedAmount:0};
          return '<article class="metric-card"><span>'+escapeHtml(status.replaceAll('_',' '))+' requests</span><strong>'+money(item.requestedAmount)+'</strong><small>'+Number(item.count||0)+' requests · workflow amount</small></article>';
        }).join('');
      }
      const policy=$('ledger-policy-status');
      if(policy)policy.textContent=reconciliation.commissionPolicyPercent===null?'Commission policy: NOT CONFIGURED':'Commission policy: '+Number(reconciliation.commissionPolicyPercent).toFixed(2)+'%';
      const reconciliationNote=$('ledger-reconciliation-note');
      if(reconciliationNote)reconciliationNote.textContent=reconciliation.note||'Payout request totals are workflow amounts, not proof of bank settlement.';
      $('ledger-page-info').textContent='Page '+ledgerPage+' of '+ledgerPages+' · '+Number(data.total||0)+' entries';
      $('ledger-prev').disabled=ledgerPage<=1;
      $('ledger-next').disabled=ledgerPage>=ledgerPages;
      renderAdminLedger(data.note||'');
    } catch(error) {
      summary.innerHTML='<div class="empty-state"><strong>Unable to load ledger totals</strong>'+escapeHtml(error.message)+'</div>';
      list.innerHTML='<div class="empty-state"><strong>Unable to load ledger entries</strong>'+escapeHtml(error.message)+'</div>';
    }
  }
  function renderAdminLedger(note) {
    const list=$('ledger-list');
    if(!ledgerEntries.length) {
      list.innerHTML='<div class="empty-state"><strong>No ledger entries recorded</strong>No seller credits, commissions or adjustments have been posted. The ledger foundation is ready, but settlement rules remain inactive.</div>';
      return;
    }
    list.innerHTML=ledgerEntries.map(entry=>{
      const payment=entry.payment||{}, vendor=entry.vendor||{}, order=entry.order||{};
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(vendor.name||'Seller')+'</h3><p>'+escapeHtml(order.orderNumber||'Order unavailable')+' · '+escapeHtml(date(entry.createdAt))+'</p></div><span class="status-pill">'+escapeHtml(entry.entryType.replaceAll('_',' '))+'</span></div><div class="detail-grid"><div><span>Amount</span><strong>'+money(entry.amount)+' '+escapeHtml(entry.currency||'NGN')+'</strong></div><div><span>Payment provider</span><strong>'+escapeHtml(payment.provider||'—')+'</strong></div><div><span>Payment reference</span><strong>'+escapeHtml(payment.providerRef||'—')+'</strong></div><div><span>Vendor ID</span><strong>'+escapeHtml(vendor.id||'—')+'</strong></div><div><span>Fulfilment</span><strong>'+escapeHtml(entry.vendorOrder?.status||'—')+'</strong></div><div><span>Entry ID</span><strong>'+escapeHtml(entry.id)+'</strong></div></div>'+(entry.description?'<p class="settings-help">'+escapeHtml(entry.description)+'</p>':'')+'</article>';
    }).join('');
  }

  async function loadRefundRequests() {
    const list=$('refund-request-list');
    if(!list)return;
    list.innerHTML='<div class="loading-state">Loading refund requests…</div>';
    try { refundRequests=await api('/payments/admin/refunds'); renderRefundRequests(); }
    catch(error){list.innerHTML='<div class="empty-state"><strong>Unable to load refund requests</strong>'+escapeHtml(error.message)+'</div>';}
  }
  function renderRefundRequests() {
    const list=$('refund-request-list');
    if(!list)return;
    if(!refundRequests.length){list.innerHTML='<div class="empty-state"><strong>No refund requests</strong>Open a refund review from a successfully paid order.</div>';return;}
    list.innerHTML=refundRequests.map(refund=>{
      const payment=refund.payment||{},order=payment.order||{},customer=order.customer||{};
      const name=[customer.firstName,customer.lastName].filter(Boolean).join(' ')||'Customer';
      let actions='';
      if(refund.status==='REQUESTED') actions='<div class="refund-actions"><label>Resolution note<textarea rows="2" data-refund-note="'+escapeHtml(refund.id)+'" placeholder="Reason if rejecting, or notes for processing"></textarea></label><div class="action-buttons"><button class="action-button" data-refund-update="'+escapeHtml(refund.id)+'" data-refund-status="PROCESSING">Mark processing</button><button class="action-button danger" data-refund-update="'+escapeHtml(refund.id)+'" data-refund-status="REJECTED">Reject</button></div></div>';
      else if(refund.status==='PROCESSING') actions='<div class="refund-actions"><label>External refund reference<input data-refund-reference="'+escapeHtml(refund.id)+'" maxlength="120" placeholder="Bank / provider refund reference"></label><label>Resolution note<textarea rows="2" data-refund-note="'+escapeHtml(refund.id)+'" placeholder="Optional settlement details"></textarea></label><div class="action-buttons"><button class="action-button" data-refund-update="'+escapeHtml(refund.id)+'" data-refund-status="COMPLETED">Confirm refund sent</button><button class="action-button danger" data-refund-update="'+escapeHtml(refund.id)+'" data-refund-status="REJECTED">Reject</button></div><small class="settings-help">Confirm only after the funds have actually been returned.</small></div>';
      else if(refund.externalReference) actions='<p class="settings-help">Settlement reference: <strong>'+escapeHtml(refund.externalReference)+'</strong></p>';
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(order.orderNumber||'Order refund')+'</h3><p>'+escapeHtml(name)+' · '+escapeHtml(customer.email||'')+' · Requested '+escapeHtml(date(refund.requestedAt))+'</p></div><span class="status-pill '+(refund.status==='COMPLETED'?'status-approved':refund.status==='REJECTED'?'status-rejected':refund.status==='PROCESSING'?'status-processing':'status-pending')+'">'+escapeHtml(refund.status)+'</span></div><div class="detail-grid"><div><span>Provider</span><strong>'+escapeHtml(payment.provider||'—')+'</strong></div><div><span>Payment reference</span><strong>'+escapeHtml(payment.providerRef||'—')+'</strong></div><div><span>Refund amount</span><strong>'+money(refund.amount)+' '+escapeHtml(refund.currency||'NGN')+'</strong></div><div><span>Reason</span><strong>'+escapeHtml(refund.reason)+'</strong></div><div><span>Requested by</span><strong>'+escapeHtml(refund.requestedById)+'</strong></div><div><span>Processed at</span><strong>'+escapeHtml(date(refund.processedAt))+'</strong></div></div>'+(refund.resolutionNote?'<p class="settings-help">Resolution: '+escapeHtml(refund.resolutionNote)+'</p>':'')+actions+'</article>';
    }).join('');
  }
  async function requestRefund(paymentId) {
    const reason=document.querySelector('[data-refund-reason="'+CSS.escape(paymentId)+'"]')?.value.trim()||'';
    const button=document.querySelector('[data-refund-request="'+CSS.escape(paymentId)+'"]');
    if(button)button.disabled=true;
    try {
      await api('/payments/admin/'+encodeURIComponent(paymentId)+'/refund',{method:'POST',body:JSON.stringify({reason})});
      showMessage('Refund review opened. This action does not move money.');
      await loadRefundRequests(); await loadOrders();
    } catch(error){showMessage(error.message,true);if(button)button.disabled=false;}
  }
  async function updateRefundRequest(id,status) {
    const note=document.querySelector('[data-refund-note="'+CSS.escape(id)+'"]')?.value.trim()||'';
    const reference=document.querySelector('[data-refund-reference="'+CSS.escape(id)+'"]')?.value.trim()||'';
    const button=document.querySelector('[data-refund-update="'+CSS.escape(id)+'"][data-refund-status="'+CSS.escape(status)+'"]');
    if(button)button.disabled=true;
    try {
      await api('/payments/admin/refunds/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify({status,externalReference:reference||undefined,resolutionNote:note||undefined})});
      showMessage(status==='COMPLETED'?'Refund settlement recorded.':status==='PROCESSING'?'Refund marked as processing.':'Refund request rejected.');
      await loadRefundRequests(); await loadOrders();
    } catch(error){showMessage(error.message,true);if(button)button.disabled=false;}
  }

  async function confirmManualPayment(id) {
    if(pendingManualConfirmId!==id){pendingManualConfirmId=id;loadManualPayments();showMessage('Review the order and click the confirmation button once more only after verifying receipt.');return;}
    pendingManualConfirmId=null;
    try { await api('/payments/admin/manual/'+encodeURIComponent(id)+'/confirm',{method:'POST'}); showMessage('Payment confirmation saved.'); loadManualPayments(); }
    catch(error){showMessage(error.message,true);}
  }

  function applyAppearance() {
    const theme=localStorage.getItem('nexa_admin_theme')||'light';
    const density=localStorage.getItem('nexa_admin_density')||'comfortable';
    document.body.dataset.theme=theme;
    document.body.dataset.density=density;
    if($('admin-theme'))$('admin-theme').value=theme;
    if($('admin-density'))$('admin-density').value=density;
  }
  async function loadAdminProfile() {
    try {
      const profile=await api('/auth/me');
      if(profile.role!=='ADMIN')throw new Error('Administrator access is required.');
      currentUser=profile;
      $('admin-first-name').value=profile.firstName||'';
      $('admin-last-name').value=profile.lastName||'';
      $('admin-email').value=profile.email||'';
      $('admin-profile-summary-name').textContent=[profile.firstName,profile.lastName].filter(Boolean).join(' ')||'Administrator';
      $('admin-profile-summary-email').textContent=profile.email||'Not available';
      $('user-name').textContent=[profile.firstName,profile.lastName].filter(Boolean).join(' ')||'Administrator';
      $('welcome-name').textContent=profile.firstName||'Administrator';
      $('user-avatar').textContent=(profile.firstName||'A').slice(0,1).toUpperCase();$('account-menu-avatar').textContent=(profile.firstName||'A').slice(0,1).toUpperCase();$('account-menu-name').textContent=[profile.firstName,profile.lastName].filter(Boolean).join(' ')||'Administrator';
      applyAppearance();
      const security=await api('/auth/admin-mfa/status');
      $('admin-mfa-status').textContent=security.enabled?'Enabled · '+security.recoveryCodesRemaining+' unused recovery codes':'Not enabled';
      $('admin-mfa-status').classList.toggle('security-good',security.enabled);
    } catch(error){showMessage(error.message,true);}
  }
  async function saveAdminProfile(event) {
    event.preventDefault();
    const button=$('save-admin-profile');button.disabled=true;
    try {
      const firstName=$('admin-first-name').value.trim(),lastName=$('admin-last-name').value.trim();
      if(!firstName||!lastName)throw new Error('Enter both first and last name.');
      const profile=await api('/auth/admin/profile',{method:'PATCH',body:JSON.stringify({firstName,lastName})});
      currentUser=profile;
      $('user-name').textContent=firstName+' '+lastName;$('welcome-name').textContent=firstName;
      $('user-avatar').textContent=firstName.slice(0,1).toUpperCase();$('account-menu-avatar').textContent=firstName.slice(0,1).toUpperCase();$('account-menu-name').textContent=firstName+' '+lastName;
      showMessage('Administrator profile updated.');
    } catch(error){showMessage(error.message,true);}
    finally{button.disabled=false;}
  }
  async function changeAdminPassword(event) {
    event.preventDefault();
    const button=$('change-admin-password');button.disabled=true;
    try {
      const currentPassword=$('admin-current-password').value;
      const newPassword=$('admin-new-password').value;
      if(newPassword!==$('admin-confirm-password').value)throw new Error('The new password confirmation does not match.');
      if(newPassword.length<12)throw new Error('The new password must contain at least 12 characters.');
      await api('/auth/admin/password',{method:'PATCH',body:JSON.stringify({currentPassword,newPassword})});
      $('admin-password-form').reset();
      showMessage('Password updated successfully. Sign in again with your new password after your current session expires.');
    } catch(error){showMessage(error.message,true);}
    finally{button.disabled=false;}
  }

  let merchandisingProducts = [];
  let editingCouponId = null;
  function resetCouponForm() {
    editingCouponId=null;
    $('coupon-form').reset();
    $('coupon-form-title').textContent='Create a coupon';
    $('coupon-code').disabled=false;
    $('coupon-type').disabled=false;
    $('coupon-active').checked=false;
    $('coupon-min-order').value='0';
    $('coupon-customer-limit').value='1';
    $('coupon-save').textContent='Create coupon';
    $('coupon-cancel-edit').hidden=true;
  }
  async function loadCoupons() {
    $('coupon-list').innerHTML='<div class="loading-state">Loading coupons…</div>';
    try {
      const rows=await api('/coupons/admin');
      const coupons=Array.isArray(rows)?rows:[];
      $('coupon-count').textContent=coupons.length+' coupon(s)';
      $('coupon-list').innerHTML=coupons.length?coupons.map(c=>{
        const discount=c.discountType==='PERCENTAGE'?Number(c.discountValue)+'% off':money(c.discountValue)+' off';
        const usage=Number(c.usedCount||0)+' / '+(c.usageLimit==null?'Unlimited':Number(c.usageLimit))+' used';
        const active=Boolean(c.isActive);
        return '<article class="record-card merchandising-record"><div class="record-main"><strong>'+escapeHtml(c.code)+' · '+escapeHtml(discount)+'</strong><span>'+escapeHtml(c.description||'No description')+'</span><small>'+date(c.startsAt)+' → '+date(c.endsAt)+' · Minimum '+money(c.minOrderValue)+' · '+usage+' · '+Number(c.perCustomerLimit)+' per customer</small></div><div class="record-actions"><span class="status-pill '+(active?'status-active':'status-archived')+'">'+(active?'Enabled':'Disabled')+'</span><button class="secondary-button" type="button" data-coupon-edit="'+escapeHtml(c.id)+'">Edit</button><button class="secondary-button" type="button" data-coupon-toggle="'+escapeHtml(c.id)+'" data-enabled="'+String(active)+'">'+(active?'Pause':'Activate')+'</button><button class="secondary-button" type="button" data-coupon-redemptions="'+escapeHtml(c.id)+'">Usage</button></div><div id="coupon-redemptions-'+escapeHtml(c.id)+'" class="coupon-redemptions" hidden></div></article>';
      }).join(''):'<div class="empty-state">No coupons created yet. Create your first discount code above.</div>';
    } catch(error) {
      $('coupon-list').innerHTML='<div class="empty-state">'+escapeHtml(error.message)+'</div>';
      showMessage(error.message,true);
    }
  }
  $('coupon-form')?.addEventListener('submit',async event=>{
    event.preventDefault();
    const button=$('coupon-save');button.disabled=true;
    try {
      const startsAt=new Date($('coupon-start').value),endsAt=new Date($('coupon-end').value);
      const payload={
        description:$('coupon-description').value.trim(),
        discountValue:$('coupon-value').value,
        maxDiscount:$('coupon-max-discount').value||null,
        minOrderValue:$('coupon-min-order').value,
        usageLimit:$('coupon-usage-limit').value||null,
        perCustomerLimit:Number($('coupon-customer-limit').value),
        startsAt:startsAt.toISOString(),endsAt:endsAt.toISOString(),
        isActive:$('coupon-active').checked
      };
      if(editingCouponId) {
        await api('/coupons/admin/'+encodeURIComponent(editingCouponId),{method:'PATCH',body:JSON.stringify(payload)});
        showMessage('Coupon updated.');
      } else {
        await api('/coupons/admin',{method:'POST',body:JSON.stringify({ ...payload, code:$('coupon-code').value.trim().toUpperCase(), discountType:$('coupon-type').value })});
        showMessage('Coupon created.');
      }
      resetCouponForm();await loadCoupons();
    } catch(error){showMessage(error.message,true);}
    finally{button.disabled=false;}
  });
  $('coupon-cancel-edit')?.addEventListener('click',resetCouponForm);
  $('coupon-list')?.addEventListener('click',async event=>{
    const edit=event.target.closest('[data-coupon-edit]');
    if(edit){
      try{
        const rows=await api('/coupons/admin');const c=rows.find(item=>item.id===edit.dataset.couponEdit);if(!c)throw new Error('Coupon not found.');
        editingCouponId=c.id;$('coupon-form-title').textContent='Edit '+c.code;$('coupon-code').value=c.code;$('coupon-code').disabled=true;$('coupon-type').value=c.discountType;$('coupon-type').disabled=true;
        $('coupon-value').value=c.discountValue;$('coupon-description').value=c.description||'';$('coupon-max-discount').value=c.maxDiscount??'';$('coupon-min-order').value=c.minOrderValue??0;$('coupon-usage-limit').value=c.usageLimit??'';$('coupon-customer-limit').value=c.perCustomerLimit;
        $('coupon-start').value=localDateTime(c.startsAt);$('coupon-end').value=localDateTime(c.endsAt);$('coupon-active').checked=Boolean(c.isActive);
        $('coupon-save').textContent='Save changes';$('coupon-cancel-edit').hidden=false;$('page-coupons').scrollIntoView({behavior:'smooth',block:'start'});
      }catch(error){showMessage(error.message,true);}
      return;
    }
    const toggle=event.target.closest('[data-coupon-toggle]');
    if(toggle){
      toggle.disabled=true;
      try{await api('/coupons/admin/'+encodeURIComponent(toggle.dataset.couponToggle),{method:'PATCH',body:JSON.stringify({isActive:toggle.dataset.enabled!=='true'})});showMessage('Coupon status updated.');await loadCoupons();}
      catch(error){showMessage(error.message,true);toggle.disabled=false;}
      return;
    }
    const usage=event.target.closest('[data-coupon-redemptions]');
    if(usage){
      const panel=$('coupon-redemptions-'+usage.dataset.couponRedemptions);panel.hidden=false;panel.innerHTML='<div class="loading-state">Loading redemption history…</div>';
      try{const rows=await api('/coupons/admin/'+encodeURIComponent(usage.dataset.couponRedemptions)+'/redemptions');panel.innerHTML=rows.length?'<strong>Redemption history</strong>'+rows.map(r=>'<p>'+escapeHtml(r.user.firstName+' '+r.user.lastName)+' · '+escapeHtml(r.user.email)+' · '+escapeHtml(r.order.orderNumber)+' · '+escapeHtml(r.status)+' · '+money(r.discountAmount)+' · '+date(r.createdAt)+'</p>').join(''):'<p>No redemptions recorded.</p>';}
      catch(error){panel.textContent=error.message;}
    }
  });
  $('refresh-coupons')?.addEventListener('click',loadCoupons);

  async function loadMerchandising() {
    $('featured-placement-list').innerHTML='<div class="loading-state">Loading featured placements…</div>';
    $('flash-sale-list').innerHTML='<div class="loading-state">Loading flash sales…</div>';
    try {
      const [catalogue,featured,sales]=await Promise.all([
        fetch(API+'/products?limit=50&sort=newest').then(async r=>{if(!r.ok)throw new Error('Product catalogue could not be loaded.');return r.json();}),
        api('/merchandising/admin/featured'),
        api('/merchandising/admin/flash-sales')
      ]);
      merchandisingProducts=Array.isArray(catalogue.items)?catalogue.items:[];
      const options='<option value="">Choose an approved product</option>'+merchandisingProducts.map(p=>'<option value="'+escapeHtml(p.id)+'">'+escapeHtml(p.name)+' · '+money(p.price)+' · stock '+Number(p.stock||0)+'</option>').join('');
      $('featured-product').innerHTML=options;
      $('flash-product').innerHTML=options;
      renderFeaturedPlacements(featured);
      renderFlashSales(sales);
    } catch(error) {
      $('featured-placement-list').innerHTML='<div class="empty-state">'+escapeHtml(error.message)+'</div>';
      $('flash-sale-list').innerHTML='<div class="empty-state">'+escapeHtml(error.message)+'</div>';
      showMessage(error.message,true);
    }
  }
  function renderFeaturedPlacements(items) {
    const rows=Array.isArray(items)?items:[];
    $('featured-count').textContent=rows.length+' placement(s)';
    $('featured-placement-list').innerHTML=rows.length?rows.map(item=>'<article class="record-card merchandising-record"><div class="record-main"><strong>'+escapeHtml(item.title)+'</strong><span>'+escapeHtml(item.product?.name||'Product unavailable')+' · Position '+Number(item.position)+'</span><small>'+date(item.startsAt)+' → '+(item.endsAt?date(item.endsAt):'No end date')+' · '+(item.history?.length||0)+' audit event(s)</small></div><div class="record-actions"><span class="status-pill '+(item.isActive?'status-active':'status-archived')+'">'+(item.isActive?'Enabled':'Disabled')+'</span><button class="secondary-button" type="button" data-featured-toggle="'+escapeHtml(item.id)+'" data-enabled="'+String(item.isActive)+'">'+(item.isActive?'Disable':'Enable')+'</button></div></article>').join(''):'<div class="empty-state">No featured placements configured yet.</div>';
  }
  function renderFlashSales(items) {
    const rows=Array.isArray(items)?items:[];
    $('flash-sale-count').textContent=rows.length+' campaign(s)';
    $('flash-sale-list').innerHTML=rows.length?rows.map(sale=>'<article class="record-card merchandising-record"><div class="record-main"><strong>'+escapeHtml(sale.title)+'</strong><span>'+((sale.items||[]).length)+' product(s) · '+(sale.items||[]).map(item=>escapeHtml(item.product?.name||'Product')).join(', ')+'</span><small>'+date(sale.startsAt)+' → '+date(sale.endsAt)+' · '+(sale.history?.length||0)+' audit event(s)</small></div><div class="record-actions"><span class="status-pill '+(sale.isActive?'status-active':'status-archived')+'">'+(sale.isActive?'Enabled':'Draft / disabled')+'</span><button class="secondary-button" type="button" data-flash-toggle="'+escapeHtml(sale.id)+'" data-enabled="'+String(sale.isActive)+'">'+(sale.isActive?'Disable':'Enable')+'</button></div></article>').join(''):'<div class="empty-state">No flash-sale campaigns configured yet.</div>';
  }
  $('featured-placement-form').addEventListener('submit',async event=>{
    event.preventDefault();
    const button=event.currentTarget.querySelector('button[type="submit"]');button.disabled=true;
    try {
      const startsAt=new Date($('featured-start').value),endsRaw=$('featured-end').value;
      await api('/merchandising/admin/featured',{method:'POST',body:JSON.stringify({title:$('featured-title').value.trim(),productId:$('featured-product').value,startsAt:startsAt.toISOString(),endsAt:endsRaw?new Date(endsRaw).toISOString():null,position:Number($('featured-position').value),isActive:true})});
      event.currentTarget.reset();$('featured-position').value='0';showMessage('Featured placement saved.');await loadMerchandising();
    } catch(error){showMessage(error.message,true);}
    finally{button.disabled=false;}
  });
  $('flash-sale-form').addEventListener('submit',async event=>{
    event.preventDefault();
    const button=event.currentTarget.querySelector('button[type="submit"]');button.disabled=true;
    try {
      const startsAt=new Date($('flash-start').value),endsAt=new Date($('flash-end').value);
      await api('/merchandising/admin/flash-sales',{method:'POST',body:JSON.stringify({title:$('flash-title').value.trim(),description:$('flash-description').value.trim(),startsAt:startsAt.toISOString(),endsAt:endsAt.toISOString(),isActive:false,items:[{productId:$('flash-product').value,salePrice:$('flash-price').value,quantityLimit:Number($('flash-quantity').value)}]})});
      event.currentTarget.reset();showMessage('Flash-sale campaign saved as a draft. Enable it when you are ready to run the scheduled promotion.');await loadMerchandising();
    } catch(error){showMessage(error.message,true);}
    finally{button.disabled=false;}
  });
  $('featured-placement-list').addEventListener('click',async event=>{
    const button=event.target.closest('[data-featured-toggle]');if(!button)return;
    button.disabled=true;
    try{await api('/merchandising/admin/featured/'+encodeURIComponent(button.dataset.featuredToggle),{method:'PATCH',body:JSON.stringify({isActive:button.dataset.enabled!=='true'})});showMessage('Featured placement updated.');await loadMerchandising();}
    catch(error){showMessage(error.message,true);button.disabled=false;}
  });
  $('flash-sale-list').addEventListener('click',async event=>{
    const button=event.target.closest('[data-flash-toggle]');if(!button)return;
    button.disabled=true;
    try{
      await api('/merchandising/admin/flash-sales/'+encodeURIComponent(button.dataset.flashToggle),{method:'PATCH',body:JSON.stringify({isActive:button.dataset.enabled!=='true'})});
      showMessage('Flash-sale campaign updated.');await loadMerchandising();
    }catch(error){showMessage(error.message,true);button.disabled=false;}
  });
  $('refresh-merchandising').addEventListener('click',loadMerchandising);

  $('login-form').addEventListener('submit',login);
  $('mfa-code-form').addEventListener('submit',submitAdminMfa);
  $('mfa-continue').addEventListener('click',async()=>{if(!pendingMfaSession)return;try{await activateAdminSession(pendingMfaSession);pendingMfaSession=null;}catch(error){$('mfa-error').textContent=error.message;$('mfa-error').hidden=false;}});
  $('admin-profile-form').addEventListener('submit',saveAdminProfile);
  $('store-settings-form').addEventListener('submit',saveStoreSettings);
  $('rewards-program-form')?.addEventListener('submit',saveRewardsProgram);
  $('refresh-rewards-program')?.addEventListener('click',loadRewardsProgram);
  $('support-contact-form').addEventListener('submit',saveSupportContactSettings);
  $('refresh-support-contacts').addEventListener('click',loadSupportContactSettings);
  $('refresh-manual-payments').addEventListener('click',()=>{loadManualPayments();loadSettlementReconciliation();});
  $('refresh-stale-paystack')?.addEventListener('click',loadStalePaystackPayments);
  $('stale-paystack-list')?.addEventListener('click',event=>{const button=event.target.closest('[data-stale-paystack-verify]');if(button)verifyStalePaystackPayment(button.dataset.stalePaystackVerify);});
  $('refresh-ledger-reconciliation')?.addEventListener('click',loadSettlementReconciliation);
  $('refresh-payouts')?.addEventListener('click',loadPayoutRequests);
  $('payout-status')?.addEventListener('change',loadPayoutRequests);
  $('payout-request-list')?.addEventListener('click',event=>{const button=event.target.closest('[data-payout-action]');if(button)payoutAction(button.dataset.id,button.dataset.payoutAction);});
  $('export-ledger')?.addEventListener('click',exportAdminLedger);
  $('refresh-ledger').addEventListener('click',loadAdminLedger);
  $('filter-ledger').addEventListener('click',()=>{ledgerPage=1;loadAdminLedger();});
  $('ledger-prev').addEventListener('click',()=>{if(ledgerPage>1){ledgerPage--;loadAdminLedger();}});
  $('ledger-next').addEventListener('click',()=>{if(ledgerPage<ledgerPages){ledgerPage++;loadAdminLedger();}});

  $('manual-payment-list').addEventListener('click',event=>{const button=event.target.closest('[data-manual-payment-confirm]');if(button)confirmManualPayment(button.dataset.manualPaymentConfirm);});
  $('settlement-reconciliation-list')?.addEventListener('click',event=>{const button=event.target.closest('[data-settlement-reconcile]');if(button)reconcileSettlementLedger(button.dataset.settlementReconcile);});
  $('refresh-refunds').addEventListener('click',loadRefundRequests);
  $('refund-request-list').addEventListener('click',event=>{const button=event.target.closest('[data-refund-update]');if(button)updateRefundRequest(button.dataset.refundUpdate,button.dataset.refundStatus);});
  $('order-list').addEventListener('click',event=>{const button=event.target.closest('[data-refund-request]');if(button)requestRefund(button.dataset.refundRequest);});
  $('shipping-rate-form').addEventListener('submit',saveShippingRate);
  $('refresh-shipping-rates').addEventListener('click',loadShippingRates);
  $('cancel-shipping-edit').addEventListener('click',resetShippingForm);
  $('shipping-rate-list').addEventListener('click',event=>{
    const edit=event.target.closest('[data-shipping-edit]');if(edit){editShippingRate(edit.dataset.shippingEdit);return;}
    const off=event.target.closest('[data-shipping-deactivate]');if(off){deactivateShippingRate(off.dataset.shippingDeactivate,false);return;}
    const on=event.target.closest('[data-shipping-reactivate]');if(on)deactivateShippingRate(on.dataset.shippingReactivate,true);
  });
  $('render-connection-form').addEventListener('submit',saveRenderConnection);
  $('disconnect-render').addEventListener('click',disconnectRender);
  $('refresh-render-env').addEventListener('click',loadRenderEnvironmentManager);
  $('refresh-nexamail')?.addEventListener('click',loadNexaMailAdmin);
  $('nexamail-message-list')?.addEventListener('click',event=>{const button=event.target.closest('[data-nexamail-retry]');if(button)retryNexaMailMessage(button.dataset.nexamailRetry,button);});
  $('render-service-select').addEventListener('change',()=>{renderSelectedService=$('render-service-select').value;renderVariableList();});
  $('render-env-form').addEventListener('submit',saveRenderVariable);
  $('render-env-list').addEventListener('click',event=>{const button=event.target.closest('[data-env-delete]');if(button)removeRenderVariable(button.dataset.envDelete);});
  $('deploy-render-service').addEventListener('click',deployRenderService);
  $('admin-password-form').addEventListener('submit',changeAdminPassword);
  $('refresh-admin-profile').addEventListener('click',loadAdminProfile);
  $('refresh-store-settings').addEventListener('click',loadStoreSettings);
  $('refresh-agreement-acceptances').addEventListener('click',loadAgreementAcceptances);
  $('agreement-type').addEventListener('change',()=>{agreementPage=1;loadAgreementAcceptances();});
  $('agreement-prev').addEventListener('click',()=>{if(agreementPage>1){agreementPage--;loadAgreementAcceptances();}});
  $('agreement-next').addEventListener('click',()=>{if(agreementPage<agreementPages){agreementPage++;loadAgreementAcceptances();}});
  $('admin-theme').addEventListener('change',()=>{localStorage.setItem('nexa_admin_theme',$('admin-theme').value);applyAppearance();});
  $('admin-density').addEventListener('change',()=>{localStorage.setItem('nexa_admin_density',$('admin-density').value);applyAppearance();});
  $('refresh-analytics')?.addEventListener('click',loadAnalyticsReports);
   $('apply-analytics-filters')?.addEventListener('click',loadAnalyticsReports);
   $('export-analytics')?.addEventListener('click',exportAnalyticsCsv);
   $('setup-form').addEventListener('submit',bootstrapAdmin);
  $('toggle-setup').addEventListener('click',()=>{$('setup-form').hidden=!$('setup-form').hidden;$('setup-success').hidden=true;$('setup-error').hidden=true;});
  $('cancel-setup').addEventListener('click',()=>{$('setup-form').hidden=true;});
  $('logout-button').addEventListener('click',()=>signOut());
  const accountTrigger=$('admin-account-trigger');
  const accountMenu=$('admin-account-menu');
  const navGroups=['catalog','vendors','orders','payment','support','growth'].map(name=>({name,toggle:$(name+'-nav-toggle'),menu:$(name+'-nav-menu'),root:$(name+'-nav-group')}));
  function closeNavGroup(group) { group.menu.hidden=true; group.toggle.setAttribute('aria-expanded','false'); group.toggle.classList.remove('is-active'); }
  function closeAllNavGroups(except=null) { navGroups.forEach(group=>{if(group!==except)closeNavGroup(group);}); }
  function closeAccountMenu() {
    accountMenu.hidden=true;
    accountTrigger.setAttribute('aria-expanded','false');
  }
  navGroups.forEach(group=>group.toggle.addEventListener('click',()=>{
    const opening=group.menu.hidden;
    closeAllNavGroups(group);
    group.menu.hidden=!opening;
    group.toggle.setAttribute('aria-expanded',String(opening));
    group.toggle.classList.toggle('is-active',opening);
  }));
  accountTrigger.addEventListener('click',()=>{
    const opening=accountMenu.hidden;
    accountMenu.hidden=!opening;
    accountTrigger.setAttribute('aria-expanded',String(opening));
  });
  $('account-menu-signout').addEventListener('click',()=>{closeAccountMenu();signOut();});
  document.addEventListener('click',event=>{
    if(!event.target.closest('.topbar-user-wrap'))closeAccountMenu();
    if(!event.target.closest('.nav-group'))closeAllNavGroups();
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!accountMenu.hidden){closeAccountMenu();accountTrigger.focus();}
    const openGroup=navGroups.find(group=>!group.menu.hidden); if(event.key==='Escape'&&openGroup){closeNavGroup(openGroup);openGroup.toggle.focus();}
  });
  document.querySelectorAll('[data-page]').forEach(button=>button.addEventListener('click',()=>{
    if(button.closest('#admin-account-menu'))closeAccountMenu();
    if(button.closest('.nav-submenu'))closeAllNavGroups();
    navigate(button.dataset.page);
    
  }));
  $('product-create-form').addEventListener('submit',createAdminProduct);
  $('category-form')?.addEventListener('submit',saveCategory);
  $('cancel-category-edit')?.addEventListener('click',resetCategoryForm);
  $('refresh-categories')?.addEventListener('click',loadCategories);
  $('category-list')?.addEventListener('click',categoryAction);
  $('product-list').addEventListener('submit',saveAdminProduct);
  $('product-status').addEventListener('change',()=>{productPage=1;loadProducts();});
  $('product-search').addEventListener('input',()=>{productPage=1;loadProducts();});
  $('refresh-products').addEventListener('click',loadProducts);
  $('product-prev').addEventListener('click',()=>{if(productPage>1){productPage--;loadProducts();}});
  $('product-next').addEventListener('click',()=>{if(productPage<productPages){productPage++;loadProducts();}});
  $('product-list').addEventListener('click',event=>{const button=event.target.closest('[data-product-action]');if(button)productAction(button.dataset.id,button.dataset.productAction);});
  $('review-status').addEventListener('change',()=>{reviewPage=1;loadReviews();});
  $('review-search').addEventListener('input',()=>{clearTimeout(reviewSearchTimer);reviewSearchTimer=setTimeout(()=>{reviewPage=1;loadReviews();},350);});
  $('refresh-reviews').addEventListener('click',loadReviews);
  $('review-prev').addEventListener('click',()=>{if(reviewPage>1){reviewPage--;loadReviews();}});
  $('review-next').addEventListener('click',()=>{if(reviewPage<reviewPages){reviewPage++;loadReviews();}});
  $('review-list').addEventListener('click',event=>{const button=event.target.closest('[data-review-action]');if(button)moderateReview(button.dataset.id,button.dataset.reviewAction);});
  $('product-question-status').addEventListener('change',()=>{productQuestionPage=1;loadAdminProductQuestions();});
  $('product-question-search').addEventListener('input',()=>{clearTimeout(productQuestionSearchTimer);productQuestionSearchTimer=setTimeout(()=>{productQuestionPage=1;loadAdminProductQuestions();},350);});
  $('refresh-product-questions').addEventListener('click',loadAdminProductQuestions);
  $('product-question-prev').addEventListener('click',()=>{if(productQuestionPage>1){productQuestionPage--;loadAdminProductQuestions();}});
  $('product-question-next').addEventListener('click',()=>{if(productQuestionPage<productQuestionPages){productQuestionPage++;loadAdminProductQuestions();}});
  $('product-question-list').addEventListener('click',event=>{const button=event.target.closest('[data-product-question-action]');if(button)moderateProductQuestion(button.dataset.id,button.dataset.productQuestionAction);});
  $('customer-status').addEventListener('change',()=>{customerPage=1;loadCustomers();});
  $('customer-role').addEventListener('change',()=>{customerPage=1;loadCustomers();});
  $('customer-search').addEventListener('input',()=>{customerPage=1;loadCustomers();});
  $('refresh-customers').addEventListener('click',loadCustomers);
  $('customer-prev').addEventListener('click',()=>{if(customerPage>1){customerPage--;loadCustomers();}});
  $('customer-next').addEventListener('click',()=>{if(customerPage<customerPages){customerPage++;loadCustomers();}});
  $('customer-list').addEventListener('click',event=>{const deletion=event.target.closest('[data-account-delete]');if(deletion){deleteAdminAccount(deletion.dataset.accountDelete,deletion.dataset.accountEmail,deletion);return;}const button=event.target.closest('[data-customer-action]');if(button)customerAction(button.dataset.id,button.dataset.customerAction);const reset=event.target.closest('[data-customer-reset]');if(reset)sendCustomerPasswordReset(reset.dataset.customerReset,reset);});
  $('customer-list').addEventListener('submit',saveCustomerProfile);
  $('vendor-status').addEventListener('change',()=>{vendorPage=1;loadVendors();});
  $('vendor-search').addEventListener('input',()=>{
    clearTimeout(vendorSearchTimer);
    vendorSearchTimer=setTimeout(()=>{vendorPage=1;loadVendors();},350);
  });
  $('refresh-vendors').addEventListener('click',loadVendors);
  $('refresh-business-verifications').addEventListener('click',loadBusinessVerifications);


  $('business-verification-status').addEventListener('change',()=>{businessVerificationPage=1;loadBusinessVerifications();});
  $('business-verification-prev').addEventListener('click',()=>{if(businessVerificationPage>1){businessVerificationPage--;loadBusinessVerifications();}});
  $('business-verification-next').addEventListener('click',()=>{if(businessVerificationPage<businessVerificationPages){businessVerificationPage++;loadBusinessVerifications();}});
  $('business-verification-list').addEventListener('submit',saveBusinessReview);
  $('vendor-prev').addEventListener('click',()=>{if(vendorPage>1){vendorPage--;loadVendors();}});
  $('vendor-next').addEventListener('click',()=>{if(vendorPage<vendorPages){vendorPage++;loadVendors();}});
  $('support-status').addEventListener('change',()=>{supportPage=1;loadSupport();});
  $('support-search').addEventListener('input',()=>{supportPage=1;loadSupport();});
  $('refresh-support').addEventListener('click',loadSupport);
  $('support-prev').addEventListener('click',()=>{if(supportPage>1){supportPage--;loadSupport();}});
  $('support-next').addEventListener('click',()=>{if(supportPage<supportPages){supportPage++;loadSupport();}});
  $('support-list').addEventListener('click',event=>{const button=event.target.closest('[data-support-action]');if(button)sendSupportReply(button.dataset.id);});
  $('newsletter-status').addEventListener('change',()=>{newsletterPage=1;loadNewsletter();});
  $('newsletter-search').addEventListener('input',()=>{clearTimeout(newsletterSearchTimer);newsletterSearchTimer=setTimeout(()=>{newsletterPage=1;loadNewsletter();},350);});
  $('refresh-newsletter').addEventListener('click',loadNewsletter);
  $('newsletter-prev').addEventListener('click',()=>{if(newsletterPage>1){newsletterPage--;loadNewsletter();}});
  $('newsletter-next').addEventListener('click',()=>{if(newsletterPage<newsletterPages){newsletterPage++;loadNewsletter();}});
  $('newsletter-list').addEventListener('click',event=>{const button=event.target.closest('[data-newsletter-action]');if(button)updateNewsletter(button.dataset.id,button.dataset.newsletterAction);});
  $('export-newsletter').addEventListener('click',exportNewsletter);
  $('order-status').addEventListener('change',()=>{orderPage=1;loadOrders();});
  $('order-payment-status').addEventListener('change',()=>{orderPage=1;loadOrders();});
  $('order-from-date').addEventListener('change',()=>{orderPage=1;loadOrders();});
  $('order-to-date').addEventListener('change',()=>{orderPage=1;loadOrders();});
  $('order-search').addEventListener('input',()=>{
    clearTimeout(orderSearchTimer);
    orderSearchTimer=setTimeout(()=>{orderPage=1;loadOrders();},350);
  });
  $('refresh-orders').addEventListener('click',loadOrders);
  $('launch-readiness-checks').addEventListener('click',event=>{const button=event.target.closest('[data-readiness-page]');if(button)navigate(button.dataset.readinessPage);});
  $('refresh-launch-readiness').addEventListener('click',loadLaunchReadiness);
  $('refresh-inventory-reconciliation').addEventListener('click',()=>{inventoryReconciliationPage=1;loadInventoryReconciliation();});
  $('inventory-reconciliation-prev').addEventListener('click',()=>{if(inventoryReconciliationPage>1){inventoryReconciliationPage--;loadInventoryReconciliation();}});
  $('inventory-reconciliation-next').addEventListener('click',()=>{if(inventoryReconciliationPage<inventoryReconciliationPages){inventoryReconciliationPage++;loadInventoryReconciliation();}});
  $('order-prev').addEventListener('click',()=>{if(orderPage>1){orderPage--;loadOrders();}});
  $('order-next').addEventListener('click',()=>{if(orderPage<orderPages){orderPage++;loadOrders();}});
  $('dispute-status').addEventListener('change',()=>{disputePage=1;loadDisputes();});
  $('dispute-search').addEventListener('input',()=>{clearTimeout(disputeSearchTimer);disputeSearchTimer=setTimeout(()=>{disputePage=1;loadDisputes();},250);});
  $('refresh-disputes').addEventListener('click',loadDisputes);
  $('refresh-returns')?.addEventListener('click',loadAdminReturns);
  $('refresh-fulfilment')?.addEventListener('click',loadAdminFulfilment);
  $('fulfilment-list')?.addEventListener('click',event=>{
    const book=event.target.closest('[data-carrier-book]');
    const track=event.target.closest('[data-carrier-track]');
    if(book){navigate('carrier-settings');$('sendbox-booking-order-id').value=book.dataset.carrierBook;showMessage('Vendor order selected. Complete the shipment details before booking.');}
    if(track){navigate('carrier-settings');$('sendbox-tracking-order-id').value=track.dataset.carrierTrack;$('sendbox-tracking-form').requestSubmit();}
  });
  $('refresh-carrier-status')?.addEventListener('click',()=>{loadSendboxCarrierSettings();loadShipbubbleCarrierSettings();});
  $('generate-shipbubble-webhook-secret')?.addEventListener('click',generateShipbubbleWebhookSecret);
  $('copy-shipbubble-webhook-url')?.addEventListener('click',async()=>{
    const text=$('shipbubble-webhook-url')?.textContent||'';
    const url=text.split(': ').slice(1).join(': ');
    if(!url){showMessage('Generate a webhook URL first.',true);return;}
    try{await navigator.clipboard.writeText(url);showMessage('Shipbubble webhook URL copied.');}
    catch{showMessage('Clipboard access was blocked. Select and copy the callback URL displayed above.',true);}
  });
  $('shipbubble-address-form')?.addEventListener('submit',submitShipbubbleAddress);
  $('shipbubble-quote-form')?.addEventListener('submit',submitShipbubbleQuote);
  $('shipbubble-booking-form')?.addEventListener('submit',submitShipbubbleBooking);
  $('shipbubble-tracking-form')?.addEventListener('submit',refreshShipbubbleTracking);
  $('generate-sendbox-webhook-secret')?.addEventListener('click',generateSendboxWebhookSecret);
  $('sendbox-quote-form')?.addEventListener('submit',submitSendboxQuote);
  $('sendbox-booking-form')?.addEventListener('submit',submitSendboxBooking);
  $('sendbox-tracking-form')?.addEventListener('submit',refreshSendboxTracking);
  $('fulfilment-status')?.addEventListener('change',loadAdminFulfilment);
  $('fulfilment-limit')?.addEventListener('change',loadAdminFulfilment);

  $('return-status')?.addEventListener('change',loadAdminReturns);
  $('return-request-list')?.addEventListener('submit',event=>{const form=event.target.closest('[data-return-update]');if(form){event.preventDefault();updateAdminReturn(form);}});

  $('dispute-prev').addEventListener('click',()=>{if(disputePage>1){disputePage--;loadDisputes();}});
  $('dispute-next').addEventListener('click',()=>{if(disputePage<disputePages){disputePage++;loadDisputes();}});
  $('dispute-list').addEventListener('submit',event=>{const form=event.target.closest('[data-dispute-update]');if(form){event.preventDefault();updateDisputeCase(form);}});
  $('order-list').addEventListener('submit',event=>{
    const createForm=event.target.closest('[data-order-case-create]');
    const updateForm=event.target.closest('[data-order-case-update]');
    if(createForm){event.preventDefault();createOrderOperationalCase(createForm);}
    else if(updateForm){event.preventDefault();updateOrderOperationalCase(updateForm);}
  });
  $('vendor-list').addEventListener('click',event=>{const deletion=event.target.closest('[data-vendor-account-delete]');if(deletion){deleteAdminAccount(deletion.dataset.vendorAccountDelete,deletion.dataset.accountEmail,deletion);return;}const button=event.target.closest('[data-action]');if(button)vendorAction(button.dataset.id,button.dataset.action);});
  $('vendor-list').addEventListener('submit',saveVendorProfile);
  $('menu-button').addEventListener('click',()=>$('sidebar').classList.toggle('open'));
  restoreSession();
})();+Number(p.priceUsd).toFixed(2)+'</strong></div><div><span>Approx. NGN cost</span><strong>'+(Number.isFinite(Number($('cj-fx-rate').textContent.replace(/[^0-9.]/g,'')))?'₦'+(Number(p.priceUsd)*Number($('cj-fx-rate').textContent.replace(/[^0-9.]/g,''))).toLocaleString('en-NG',{maximumFractionDigits:2}):'See exchange-rate panel')+'</strong></div><div><span>Stock</span><strong>'+Number(p.stock||0)+'</strong></div></div><div class="action-buttons"><button class="action-button" type="button" data-cj-stage="'+escapeHtml(p.providerProductId)+'">Stage for review</button></div></article>').join(''):'<div class="empty-state">No matching CJ products were returned.</div>';
    }catch(error){list.innerHTML='<div class="empty-state">'+escapeHtml(error.message||'CJ search failed.')+'</div>';}
    finally{button.disabled=false;button.textContent='Search CJ catalogue';}
  });
  $('cj-search-results')?.addEventListener('click',async event=>{
    const button=event.target.closest('[data-cj-stage]');if(!button)return;
    const sourceId=$('csv-import-source').value;
    if(!sourceId){showMessage('Create or select an active supplier source first.',true);return;}
    button.disabled=true;button.textContent='Staging…';
    try{const result=await api('/admin/product-imports/cj/sources/'+encodeURIComponent(sourceId)+'/products/'+encodeURIComponent(button.dataset.cjStage)+'/import',{method:'POST'});showMessage(result.status==='already-imported'?'This CJ product is already published.':'CJ product staged in the pending review queue.');await loadProductImports();}
    catch(error){showMessage(error.message||'Unable to stage CJ product.',true);button.disabled=false;button.textContent='Stage for review';}
  });
  $('product-source-form')?.addEventListener('submit',async event=>{
    event.preventDefault();const b=$('save-import-source');b.disabled=true;
    try{await api('/admin/product-imports/sources',{method:'POST',body:JSON.stringify({name:$('import-source-name').value.trim(),vendorId:$('import-source-vendor').value,feedUrl:$('import-source-url').value.trim()||undefined,markupPercent:Number($('import-source-markup').value)})});event.target.reset();$('import-source-markup').value='0';showMessage('Supplier source saved.');await loadProductImports();}
    catch(error){showMessage(error.message,true);}finally{b.disabled=false;}
  });
  $('product-csv-form')?.addEventListener('submit',async event=>{
    event.preventDefault();const b=$('run-csv-import');b.disabled=true;
    try{const result=await api('/admin/product-imports/csv',{method:'POST',body:JSON.stringify({sourceId:$('csv-import-source').value,csv:$('csv-import-content').value})});showMessage('Import complete: '+result.created+' new, '+result.updated+' updated, '+result.skipped+' skipped.');$('csv-import-content').value='';await loadProductImports();}
    catch(error){showMessage(error.message,true);}finally{b.disabled=false;}
  });
  $('refresh-product-imports')?.addEventListener('click',loadProductImports);
  $('import-source-list')?.addEventListener('click',async event=>{
    const run=event.target.closest('[data-import-run]'),toggle=event.target.closest('[data-import-toggle]');
    try{if(run){run.disabled=true;const r=await api('/admin/product-imports/sources/'+encodeURIComponent(run.dataset.importRun)+'/import',{method:'POST'});showMessage('Feed import complete: '+r.created+' new, '+r.updated+' updated, '+r.skipped+' skipped.');}
      if(toggle){toggle.disabled=true;await api('/admin/product-imports/sources/'+encodeURIComponent(toggle.dataset.importToggle),{method:'PATCH',body:JSON.stringify({isActive:toggle.dataset.active!=='true'})});showMessage('Supplier source updated.');}
      await loadProductImports();}catch(error){showMessage(error.message,true);if(run)run.disabled=false;if(toggle)toggle.disabled=false;}
  });
  $('import-queue-list')?.addEventListener('click',async event=>{
    const button=event.target.closest('[data-import-review]');if(!button)return;button.disabled=true;
    try{const id=button.dataset.id;await api('/admin/product-imports/'+encodeURIComponent(id)+'/review',{method:'PATCH',body:JSON.stringify({decision:button.dataset.importReview,note:$('import-queue-list').querySelector('[data-import-note="'+CSS.escape(id)+'"]')?.value||'',categoryId:$('import-queue-list').querySelector('[data-import-category="'+CSS.escape(id)+'"]')?.value||undefined})});showMessage(button.dataset.importReview==='approve'?'Imported product approved and published.':'Imported product rejected.');await loadProductImports();}
    catch(error){showMessage(error.message,true);button.disabled=false;}
  });
  async function loadProducts() {
    await loadProductOptions();
    const list=$('product-list'); list.innerHTML='<div class="loading-state">Loading product listings…</div>';
    try {
      const params=new URLSearchParams({page:String(productPage),limit:'25'});
      if($('product-status').value!=='ALL') params.set('status',$('product-status').value);
      if($('product-search').value.trim()) params.set('q',$('product-search').value.trim());
      const data=await api('/products/admin/moderation?'+params.toString());
      products=data.items||[]; productPages=data.pages||1;
      $('product-page-info').textContent='Page '+(data.page||1)+' of '+productPages+' · '+(data.total||0)+' listings';
      $('product-prev').disabled=productPage<=1; $('product-next').disabled=productPage>=productPages;
      renderProducts();
    } catch(error) {list.innerHTML='<div class="empty-state"><strong>Unable to load product listings</strong>'+escapeHtml(error.message)+'</div>';}
  }
  function renderProducts() {
    if(!products.length){$('product-list').innerHTML='<div class="empty-state"><strong>No product listings found</strong>Try another search or status filter.</div>';return;}
    $('product-list').innerHTML=products.map(product=>{
      const vendor=product.vendor||{};
      const category=product.category?.name||'Uncategorised';
      const details=[['Price',(product.currency||'NGN')+' '+Number(product.price||0).toLocaleString('en-NG',{minimumFractionDigits:2,maximumFractionDigits:2})],['Available stock',product.stock],['Category',category],['Seller status',vendor.status||'—'],['Seller email',vendor.contactEmail||vendor.owner?.email||'—'],['Last updated',date(product.updatedAt)]];
      const isActive=product.status==='ACTIVE';
      const action=isActive
        ? '<div class="record-actions"><label>Reason for removing this listing<textarea rows="2" data-product-note="'+escapeHtml(product.id)+'" placeholder="Explain the marketplace policy or quality concern"></textarea></label><div class="action-buttons"><button class="action-button danger" data-product-action="archive" data-id="'+escapeHtml(product.id)+'">Archive listing</button></div></div>'
        : '<div class="record-actions"><label>Moderation / restoration note<textarea rows="2" data-product-note="'+escapeHtml(product.id)+'" placeholder="Optional note for the moderation record"></textarea></label><div class="action-buttons"><button class="action-button" data-product-action="restore" data-id="'+escapeHtml(product.id)+'">Publish / restore</button></div></div>';
      const history=(product.moderationHistory||[]).map(item=>'<li><strong>'+escapeHtml(item.fromStatus)+' → '+escapeHtml(item.toStatus)+'</strong><time>'+escapeHtml(date(item.createdAt))+'</time>'+(item.note?'<p>'+escapeHtml(item.note)+'</p>':'')+'</li>').join('');
      const image=Array.isArray(product.images)&&product.images[0]&&/^https:\/\//i.test(product.images[0])
        ? '<img src="'+escapeHtml(product.images[0])+'" alt="" loading="lazy" style="width:72px;height:72px;object-fit:cover;border-radius:9px;border:1px solid #e5eaf0">'
        : '<span class="module-icon" aria-hidden="true">▧</span>';
      const editor='<details class="history product-editor"><summary>Edit product and inventory</summary><form data-product-edit-form="'+escapeHtml(product.id)+'"><div class="product-editor-grid"><label>Product name<input name="name" required minlength="2" maxlength="140" value="'+escapeHtml(product.name)+'"></label><label>Price (NGN)<input name="price" type="number" min="0.01" max="999999999999.99" step="0.01" required value="'+escapeHtml(product.price)+'"></label><label>Available stock<input name="stock" type="number" min="0" max="10000000" step="1" required value="'+escapeHtml(product.stock)+'"></label><label>Category<select name="categoryId">'+productCategoryOptions(product.categoryId)+'</select></label><label class="product-editor-wide">Description<textarea name="description" rows="3" maxlength="4000">'+escapeHtml(product.description||'')+'</textarea></label><label class="product-editor-wide">Image URLs (one HTTPS URL per line)<textarea name="images" rows="3">'+escapeHtml((product.images||[]).join('\n'))+'</textarea></label></div><div class="action-buttons"><button class="action-button" type="submit">Save product changes</button></div></form></details>';
      return '<article class="record-card"><div class="record-head"><div style="display:flex;gap:12px;align-items:center">'+image+'<div><h3>'+escapeHtml(product.name)+'</h3><p>'+escapeHtml(vendor.name||'Unknown seller')+' · Listed '+escapeHtml(date(product.createdAt))+'</p></div></div><span class="status-pill '+statusClass(product.status)+'">'+escapeHtml(product.status)+'</span></div><div class="detail-grid">'+details.map(([label,value])=>'<div><span>'+escapeHtml(label)+'</span><strong>'+escapeHtml(value??'—')+'</strong></div>').join('')+'</div>'+(product.description?'<p class="history">'+escapeHtml(product.description)+'</p>':'')+editor+action+(history?'<details class="history"><summary>Moderation history ('+product.moderationHistory.length+')</summary><ol>'+history+'</ol></details>':'<p class="history">No moderation decisions recorded.</p>')+'</article>';
    }).join('');
  }
  async function productAction(id,action) {
    const product=products.find(item=>item.id===id); if(!product)return;
    const note=document.querySelector('[data-product-note="'+CSS.escape(id)+'"]')?.value.trim();
    const button=document.querySelector('[data-product-action][data-id="'+CSS.escape(id)+'"]'); if(button)button.disabled=true;
    try {
      await api('/products/admin/'+encodeURIComponent(id)+'/moderation',{method:'PATCH',body:JSON.stringify({status:action==='archive'?'ARCHIVED':'ACTIVE',note:note||undefined})});
      showMessage(action==='archive'?'Product listing archived and removed from public view.':'Product listing published/restored to public view.');
      await loadProducts();
    } catch(error) {showMessage(error.message,true);if(button)button.disabled=false;}
  }

  async function loadSupport() {
    const list=$('support-list'); list.innerHTML='<div class="loading-state">Loading support tickets…</div>';
    try {
      const params=new URLSearchParams({page:String(supportPage),status:$('support-status').value});
      if($('support-search').value.trim()) params.set('q',$('support-search').value.trim());
      const data=await api('/support/admin/tickets?'+params.toString());
      supportTickets=data.items||[]; supportPages=data.pages||1;
      $('support-page-info').textContent='Page '+(data.page||1)+' of '+supportPages+' · '+(data.total||0)+' tickets';
      $('support-prev').disabled=supportPage<=1; $('support-next').disabled=supportPage>=supportPages;
      renderSupport();
    } catch(error) {list.innerHTML='<div class="empty-state"><strong>Unable to load support tickets</strong>'+escapeHtml(error.message)+'</div>';}
  }
  function renderSupport() {
    if(!supportTickets.length){$('support-list').innerHTML='<div class="empty-state"><strong>No support tickets found</strong>Customer requests will appear here when submitted.</div>';return;}
    $('support-list').innerHTML=supportTickets.map(ticket=>{
      const customer=ticket.user||{};
      const messages=(ticket.messages||[]).map(message=>'<div class="history"><strong>'+escapeHtml(message.senderRole==='ADMIN'?'Support team':'Customer')+'</strong><time>'+escapeHtml(date(message.createdAt))+'</time><p>'+escapeHtml(message.body)+'</p></div>').join('');
      const closed=ticket.status==='CLOSED';
      const reply=closed?'<p class="history">This ticket is closed.</p>':'<div class="record-actions"><label>Reply to customer<textarea rows="3" data-support-reply="'+escapeHtml(ticket.id)+'" placeholder="Write a clear, helpful response"></textarea></label><label>Status after reply<select data-support-status="'+escapeHtml(ticket.id)+'"><option value="IN_PROGRESS">In progress</option><option value="OPEN">Open</option><option value="RESOLVED">Resolved</option><option value="CLOSED">Close ticket</option></select></label><div class="action-buttons"><button class="action-button" data-support-action="reply" data-id="'+escapeHtml(ticket.id)+'">Send reply</button></div></div>';
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(ticket.subject)+'</h3><p>'+escapeHtml([customer.firstName,customer.lastName].filter(Boolean).join(' ')||'Marketplace customer')+' · '+escapeHtml(customer.email||'')+' · Updated '+escapeHtml(date(ticket.updatedAt))+'</p></div><span class="status-pill status-'+escapeHtml(ticket.status.toLowerCase())+'">'+escapeHtml(ticket.status.replace('_',' '))+'</span></div><div class="ticket-thread">'+messages+'</div>'+reply+'</article>';
    }).join('');
  }
  async function sendSupportReply(id) {
    const button=document.querySelector('[data-support-action][data-id="'+CSS.escape(id)+'"]');
    const message=document.querySelector('[data-support-reply="'+CSS.escape(id)+'"]')?.value.trim();
    const status=$('[data-support-status="'+CSS.escape(id)+'"]')?.value;
    if(!message){showMessage('Enter a reply before sending.',true);return;}
    if(button)button.disabled=true;
    try {
      await api('/support/admin/tickets/'+encodeURIComponent(id)+'/reply',{method:'POST',body:JSON.stringify({message,status})});
      showMessage('Reply sent and customer notified.');
      await loadSupport();
    } catch(error){showMessage(error.message,true);if(button)button.disabled=false;}
  }


  async function loadNewsletter() {
    const list=$('newsletter-list'); list.innerHTML='<div class="loading-state">Loading newsletter subscriptions…</div>';
    try {
      const params=new URLSearchParams({page:String(newsletterPage),limit:'25'});
      if($('newsletter-status').value) params.set('status',$('newsletter-status').value);
      if($('newsletter-search').value.trim()) params.set('q',$('newsletter-search').value.trim());
      const data=await api('/newsletter/admin/subscriptions?'+params.toString());
      newsletterSubscriptions=data.items||[]; newsletterPages=data.pages||1;
      $('newsletter-page-info').textContent='Page '+(data.page||1)+' of '+newsletterPages+' · '+(data.total||0)+' subscribers';
      $('newsletter-prev').disabled=newsletterPage<=1; $('newsletter-next').disabled=newsletterPage>=newsletterPages;
      renderNewsletter();
    } catch(error) {list.innerHTML='<div class="empty-state"><strong>Unable to load newsletter subscriptions</strong>'+escapeHtml(error.message)+'</div>';}
  }
  function renderNewsletter() {
    if(!newsletterSubscriptions.length){$('newsletter-list').innerHTML='<div class="empty-state"><strong>No newsletter subscriptions found</strong>New consent-based signups from the marketplace will appear here.</div>';return;}
    $('newsletter-list').innerHTML=newsletterSubscriptions.map(item=>{
      const history=(item.events||[]).map(event=>'<li><strong>'+escapeHtml(event.action)+'</strong><time>'+escapeHtml(date(event.createdAt))+'</time>'+(event.note?'<p>'+escapeHtml(event.note)+'</p>':'')+'</li>').join('');
      const statusOptions='<option value="UNSUBSCRIBED" selected>UNSUBSCRIBED</option>';
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(item.email)+'</h3><p>'+escapeHtml(item.firstName||'Subscriber')+' · Added '+escapeHtml(date(item.createdAt))+'</p></div><span class="status-pill '+statusClass(item.status)+'">'+escapeHtml(item.status)+'</span></div><div class="detail-grid"><div><span>Signup source</span><strong>'+escapeHtml(item.source||'website')+'</strong></div><div><span>Consent recorded</span><strong>'+escapeHtml(date(item.consentAt))+'</strong></div><div><span>Last subscribed</span><strong>'+escapeHtml(date(item.subscribedAt))+'</strong></div><div><span>Unsubscribed</span><strong>'+escapeHtml(date(item.unsubscribedAt))+'</strong></div></div><div class="record-actions"><label>Subscription status<select data-newsletter-status="'+escapeHtml(item.id)+'">'+statusOptions+'</select></label><label>Admin note<textarea rows="2" data-newsletter-note="'+escapeHtml(item.id)+'" placeholder="Optional audit note"></textarea></label><div class="action-buttons"><button class="action-button" data-newsletter-action="save" data-id="'+escapeHtml(item.id)+'">Save status</button><button class="action-button danger" data-newsletter-action="delete" data-id="'+escapeHtml(item.id)+'">Delete</button></div></div>'+(history?'<details class="history"><summary>Subscription history ('+(item.events||[]).length+')</summary><ol>'+history+'</ol></details>':'')+'</article>';
    }).join('');
  }
  async function updateNewsletter(id,action) {
    const item=newsletterSubscriptions.find(entry=>entry.id===id); if(!item)return;
    const button=document.querySelector('[data-newsletter-action][data-id="'+CSS.escape(id)+'"]'); if(button)button.disabled=true;
    try {
      if(action==='delete') {
        await api('/newsletter/admin/subscriptions/'+encodeURIComponent(id),{method:'DELETE'});
        showMessage('Newsletter subscription deleted. The audit event is retained.');
      } else {
        const status=$('[data-newsletter-status="'+CSS.escape(id)+'"]').value;
        const note=$('[data-newsletter-note="'+CSS.escape(id)+'"]').value.trim();
        await api('/newsletter/admin/subscriptions/'+encodeURIComponent(id)+'/status',{method:'PATCH',body:JSON.stringify({status,note:note||undefined})});
        showMessage('Newsletter subscription updated.');
      }
      await loadNewsletter();
    } catch(error){showMessage(error.message,true);if(button)button.disabled=false;}
  }
  function exportNewsletter() {
    const rows=[['Email','First name','Status','Source','Consent recorded','Subscribed at','Unsubscribed at'],...newsletterSubscriptions.map(item=>[item.email,item.firstName||'',item.status,item.source||'',item.consentAt||'',item.subscribedAt||'',item.unsubscribedAt||''])];
    const csv=rows.map(row=>row.map(value=>'"'+String(value??'').replace(/"/g,'""')+'"').join(',')).join('\\r\\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const anchor=document.createElement('a');anchor.href=url;anchor.download='nexamarket-newsletter-page-'+newsletterPage+'.csv';anchor.click();URL.revokeObjectURL(url);
  }


  async function loadReviews() {
    const list=$('review-list');list.innerHTML='<div class="loading-state">Loading product reviews…</div>';
    try {
      const params=new URLSearchParams({page:String(reviewPage),limit:'25',status:$('review-status').value});
      if($('review-search').value.trim())params.set('q',$('review-search').value.trim());
      const data=await api('/products/admin/reviews?'+params.toString());
      reviews=data.items||[];reviewPages=data.pages||1;
      $('review-page-info').textContent='Page '+(data.page||1)+' of '+reviewPages+' · '+(data.total||0)+' reviews';
      $('review-prev').disabled=reviewPage<=1;$('review-next').disabled=reviewPage>=reviewPages;
      renderReviews();
    } catch(error){list.innerHTML='<div class="empty-state"><strong>Unable to load reviews</strong>'+escapeHtml(error.message)+'</div>';}
  }
  function renderReviews() {
    if(!reviews.length){$('review-list').innerHTML='<div class="empty-state"><strong>No reviews found</strong>Customer reviews will appear here after they are submitted.</div>';return;}
    $('review-list').innerHTML=reviews.map(review=>{
      const customer=review.user||{},product=review.product||{};
      const history=(review.moderationHistory||[]).map(event=>'<li><strong>'+escapeHtml(event.fromStatus)+' → '+escapeHtml(event.toStatus)+'</strong><time>'+escapeHtml(date(event.createdAt))+'</time>'+(event.note?'<p>'+escapeHtml(event.note)+'</p>':'')+'</li>').join('');
      const action=review.status==='APPROVED'?'Hide review':'Restore review';
      const next=review.status==='APPROVED'?'hide':'restore';
      const rating=Math.max(0,Math.min(5,Number(review.rating)||0));
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(product.name||'Product review')+'</h3><p>'+escapeHtml([customer.firstName,customer.lastName].filter(Boolean).join(' ')||'Customer')+' · '+escapeHtml(customer.email||'')+' · '+escapeHtml(date(review.createdAt))+'</p></div><span class="status-pill '+(review.status==='APPROVED'?'status-approved':'status-suspended')+'">'+escapeHtml(review.status)+'</span></div><div class="review-rating" aria-label="'+escapeHtml(review.rating)+' out of 5 stars">'+('★'.repeat(rating))+('☆'.repeat(5-rating))+' <span>'+escapeHtml(review.rating)+'/5</span></div>'+(review.title?'<h4>'+escapeHtml(review.title)+'</h4>':'')+'<p class="review-comment">'+escapeHtml(review.comment||'No written comment.')+'</p><div class="detail-grid"><div><span>Verified purchase</span><strong>'+(review.verifiedPurchase?'Yes':'No')+'</strong></div><div><span>Customer</span><strong>'+escapeHtml(customer.email||'—')+'</strong></div><div><span>Product ID</span><strong>'+escapeHtml(product.id||'—')+'</strong></div></div><div class="record-actions"><label>Moderation note<textarea rows="2" data-review-note="'+escapeHtml(review.id)+'" placeholder="Explain this moderation decision"></textarea></label><div class="action-buttons"><button class="action-button '+(next==='hide'?'danger':'')+'" data-review-action="'+next+'" data-id="'+escapeHtml(review.id)+'">'+action+'</button></div></div>'+(history?'<details class="history"><summary>Moderation history ('+(review.moderationHistory||[]).length+')</summary><ol>'+history+'</ol></details>':'<p class="history">No moderation decisions recorded.</p>')+'</article>';
    }).join('');
  }
  async function moderateReview(id,action) {
    const button=document.querySelector('[data-review-action][data-id="'+CSS.escape(id)+'"]');
    const note=$('[data-review-note="'+CSS.escape(id)+'"]')?.value.trim();
    if(button)button.disabled=true;
    try {
      await api('/products/admin/reviews/'+encodeURIComponent(id)+'/status',{method:'PATCH',body:JSON.stringify({status:action==='hide'?'HIDDEN':'APPROVED',note:note||undefined})});
      showMessage(action==='hide'?'Review hidden from public view.':'Review restored to public view.');
      await loadReviews();
    } catch(error){showMessage(error.message,true);if(button)button.disabled=false;}
  }



  async function loadAdminProductQuestions() {
    const list=$('product-question-list');
    if(!list)return;
    list.innerHTML='<div class="loading-state">Loading product questions…</div>';
    try {
      const params=new URLSearchParams({page:String(productQuestionPage),limit:'25',status:$('product-question-status').value});
      if($('product-question-search').value.trim())params.set('q',$('product-question-search').value.trim());
      const data=await api('/products/admin/questions?'+params.toString());
      productQuestions=data.items||[];productQuestionPages=data.pages||1;productQuestionPage=data.page||productQuestionPage;
      $('product-question-page-info').textContent='Page '+productQuestionPage+' of '+productQuestionPages+' · '+(data.total||0)+' questions';
      $('product-question-prev').disabled=productQuestionPage<=1;$('product-question-next').disabled=productQuestionPage>=productQuestionPages;
      renderAdminProductQuestions();
    } catch(error){list.innerHTML='<div class="empty-state"><strong>Unable to load product questions</strong>'+escapeHtml(error.message)+'</div>';}
  }
  function renderAdminProductQuestions() {
    const list=$('product-question-list');
    if(!productQuestions.length){list.innerHTML='<div class="empty-state"><strong>No product questions found</strong>Questions and seller answers will appear here.</div>';return;}
    list.innerHTML=productQuestions.map(item=>{
      const action=item.status==='HIDDEN'?'restore':'hide';
      const actionLabel=action==='restore'?'Restore public Q&A':'Hide public Q&A';
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(item.product?.name||'Product')+'</h3><p>'+escapeHtml(item.vendor?.name||'Seller')+' · '+escapeHtml([item.customer?.firstName,item.customer?.lastName].filter(Boolean).join(' ')||'Customer')+' · '+escapeHtml(date(item.createdAt))+'</p></div><span class="status-pill '+(item.status==='ANSWERED'?'status-approved':item.status==='HIDDEN'?'status-suspended':'status-pending')+'">'+escapeHtml(item.status)+'</span></div><h4>Question</h4><p class="review-comment">'+escapeHtml(item.question)+'</p>'+(item.answer?'<h4>Seller answer</h4><p class="review-comment">'+escapeHtml(item.answer)+'</p>':'<p class="muted">Awaiting seller answer; this question is not public.</p>')+(item.moderationNote?'<p class="business-review-note"><strong>Moderation note:</strong> '+escapeHtml(item.moderationNote)+'</p>':'')+'<div class="record-actions"><label>Moderation note<textarea rows="2" data-product-question-note="'+escapeHtml(item.id)+'" placeholder="Explain this decision"></textarea></label><div class="action-buttons"><button class="action-button '+(action==='hide'?'danger':'')+'" data-product-question-action="'+action+'" data-id="'+escapeHtml(item.id)+'" '+(action==='restore'&&!item.answer?'disabled':'')+'>'+actionLabel+'</button></div></div></article>';
    }).join('');
  }
  async function moderateProductQuestion(id,action) {
    const button=document.querySelector('[data-product-question-action][data-id="'+CSS.escape(id)+'"]');
    const note=$('[data-product-question-note="'+CSS.escape(id)+'"]')?.value.trim();
    if(button)button.disabled=true;
    try {
      await api('/products/admin/questions/'+encodeURIComponent(id)+'/status',{method:'PATCH',body:JSON.stringify({status:action==='hide'?'HIDDEN':'ANSWERED',note:note||undefined})});
      showMessage(action==='hide'?'Product Q&A hidden from public view.':'Product Q&A restored to public view.');
      await loadAdminProductQuestions();
    } catch(error){showMessage(error.message,true);if(button)button.disabled=false;}
  }

  async function loadShippingRates() {
    $('shipping-rate-list').innerHTML='<div class="loading-state">Loading delivery rates…</div>';
    try {
      shippingRates=await api('/shipping/admin/rates');
      $('shipping-rate-count').textContent=shippingRates.length+' configured rate(s)';
      if(!shippingRates.length){$('shipping-rate-list').innerHTML='<div class="empty-state"><strong>No delivery zones configured</strong>Add a country and state with a delivery method and fee. Checkout will remain unavailable for destinations without an active rate.</div>';return;}
      $('shipping-rate-list').innerHTML=shippingRates.map(rate=>{
        const destination=[rate.city,rate.state,rate.country].filter(Boolean).join(', ');
        const usable=rate.isActive&&rate.currency==='NGN';
        const statusLabel=!rate.isActive?'INACTIVE':usable?'ACTIVE':'EXCLUDED · NGN ONLY';
        return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(destination)+'</h3><p>'+escapeHtml(rate.methodName)+' · '+escapeHtml(rate.minDeliveryDays)+'–'+escapeHtml(rate.maxDeliveryDays)+' delivery days</p></div><span class="status-pill '+(usable?'status-active':'status-suspended')+'">'+statusLabel+'</span></div><div class="detail-grid"><div><span>Delivery fee</span><strong>'+escapeHtml(rate.currency)+' '+Number(rate.fee).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+'</strong></div><div><span>Coverage</span><strong>'+(rate.city?'City-specific':'Entire state')+'</strong></div><div><span>Updated</span><strong>'+escapeHtml(date(rate.updatedAt))+'</strong></div></div>'+(rate.isActive&&rate.currency!=='NGN'?'<p class="settings-help">This legacy rate is not offered at checkout. Edit it to save the same fee as NGN, or deactivate it.</p>':'')+'<div class="record-actions"><div class="action-buttons"><button class="secondary-button" type="button" data-shipping-edit="'+escapeHtml(rate.id)+'">Edit</button>'+(rate.isActive?'<button class="action-button danger" type="button" data-shipping-deactivate="'+escapeHtml(rate.id)+'">Deactivate</button>':'<button class="action-button" type="button" data-shipping-reactivate="'+escapeHtml(rate.id)+'">Reactivate</button>')+'</div></div></article>';
      }).join('');
    } catch(error) { $('shipping-rate-list').innerHTML='<div class="empty-state"><strong>Could not load delivery rates</strong>'+escapeHtml(error.message)+'</div>'; }
  }
  function resetShippingForm() {
    editingShippingRateId=null;
    $('shipping-rate-form').reset();
    $('shipping-country').value='Nigeria';$('shipping-min-days').value='1';$('shipping-max-days').value='5';$('shipping-currency').value='NGN';
    $('shipping-form-title').textContent='Add a delivery rate';
    $('save-shipping-rate').textContent='Save delivery rate';
    $('cancel-shipping-edit').hidden=true;
  }
  function editShippingRate(id) {
    const rate=shippingRates.find(item=>item.id===id);if(!rate)return;
    editingShippingRateId=id;
    $('shipping-country').value=rate.country;$('shipping-state').value=rate.state;$('shipping-city').value=rate.city||'';
    $('shipping-method').value=rate.methodName;$('shipping-fee').value=rate.fee;$('shipping-currency').value='NGN';
    $('shipping-min-days').value=rate.minDeliveryDays;$('shipping-max-days').value=rate.maxDeliveryDays;
    $('shipping-form-title').textContent='Edit delivery rate';$('save-shipping-rate').textContent='Update delivery rate';$('cancel-shipping-edit').hidden=false;
    $('shipping-rate-form').scrollIntoView({behavior:'smooth',block:'start'});
  }
  async function saveShippingRate(event) {
    event.preventDefault();
    const button=$('save-shipping-rate');button.disabled=true;
    try {
      const payload={country:$('shipping-country').value.trim(),state:$('shipping-state').value.trim(),city:$('shipping-city').value.trim()||undefined,methodName:$('shipping-method').value.trim(),fee:Number($('shipping-fee').value),currency:$('shipping-currency').value,minDeliveryDays:Number($('shipping-min-days').value),maxDeliveryDays:Number($('shipping-max-days').value),isActive:true};
      if(payload.minDeliveryDays>payload.maxDeliveryDays)throw new Error('Maximum delivery days must be greater than or equal to minimum delivery days.');
      const editing=editingShippingRateId;
      await api(editing?'/shipping/admin/rates/'+encodeURIComponent(editing):'/shipping/admin/rates',{method:editing?'PATCH':'POST',body:JSON.stringify(payload)});
      showMessage(editing?'Delivery rate updated.':'Delivery rate created.');
      resetShippingForm();await loadShippingRates();
    } catch(error){showMessage(error.message,true);}
    finally{button.disabled=false;}
  }
  async function deactivateShippingRate(id,reactivate=false) {
    const rate=shippingRates.find(item=>item.id===id);if(!rate)return;
    try {
      if(!reactivate && !window.confirm('Deactivate delivery for '+[rate.city,rate.state,rate.country].filter(Boolean).join(', ')+'? New checkouts will no longer be able to use this rate.'))return;
      const payload={country:rate.country,state:rate.state,city:rate.city||undefined,methodName:rate.methodName,fee:Number(rate.fee),currency:rate.currency,minDeliveryDays:rate.minDeliveryDays,maxDeliveryDays:rate.maxDeliveryDays,isActive:reactivate};
      await api('/shipping/admin/rates/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify(payload)});
      showMessage(reactivate?'Delivery rate reactivated.':'Delivery rate deactivated.');await loadShippingRates();
    } catch(error){showMessage(error.message,true);}
  }
  async function loadAgreementAcceptances() {
    const list=$('agreement-acceptance-list');
    list.innerHTML='<div class="loading-state">Loading agreement acceptance records…</div>';
    try {
      const params=new URLSearchParams({type:$('agreement-type').value,page:String(agreementPage),limit:'25'});
      const data=await api('/vendors/admin/agreement-acceptances?'+params.toString());
      agreementPages=data.pages||1;agreementPage=data.page||agreementPage;
      $('agreement-page-info').textContent='Page '+agreementPage+' of '+agreementPages+' · '+(data.total||0)+' records';
      $('agreement-prev').disabled=agreementPage<=1;$('agreement-next').disabled=agreementPage>=agreementPages;
      const labels={CUSTOMER_TERMS:'Customer Terms of Service',PRIVACY_POLICY:'Privacy Policy',VENDOR_AGREEMENT:'Seller Agreement'};
      $('agreement-totals').innerHTML=(data.totalsByAgreement||[]).map(item=>'<article class="metric-card"><span>'+escapeHtml(labels[item.agreementType]||item.agreementType)+' · '+escapeHtml(item.version)+'</span><strong>'+Number(item.count||0)+'</strong><small>Recorded acceptances</small></article>').join('')||'<div class="empty-state">No acceptance records have been recorded.</div>';
      if(!data.items?.length){list.innerHTML='<div class="empty-state">No acceptance records match this filter.</div>';return;}
      list.innerHTML=data.items.map(item=>{const user=item.user||{};const name=[user.firstName,user.lastName].filter(Boolean).join(' ')||'Account';return '<article class="record-card"><div class="record-main"><div><strong>'+escapeHtml(name)+'</strong><small>'+escapeHtml(user.email||'')+' · '+escapeHtml(user.role||'')+'</small></div><span class="status status-approved">'+escapeHtml(labels[item.agreementType]||item.agreementType)+' · '+escapeHtml(item.version)+'</span></div><div class="record-meta"><span>Accepted '+escapeHtml(date(item.acceptedAt))+'</span><span>Account ID: '+escapeHtml(user.id||'')+'</span></div></article>';}).join('');
    } catch(error) {list.innerHTML='<div class="empty-state">'+escapeHtml(error.message||'Unable to load acceptance records.')+'</div>';showMessage(error.message,true);}
  }


  async function loadLaunchReadiness() {
    const summary=$('launch-readiness-summary');
    const checks=$('launch-readiness-checks');
    if(!summary||!checks)return;
    summary.innerHTML='<div class="loading-state">Running marketplace readiness checks…</div>';
    checks.innerHTML='<div class="loading-state">Checking marketplace configuration…</div>';
    try {
      const report=await api('/store-settings/admin/launch-readiness');
      const status=report.overallStatus==='ready'?'Ready':report.overallStatus==='blocked'?'Blocked':'Attention required';
      const statusClassName=report.overallStatus==='ready'?'status-approved':report.overallStatus==='blocked'?'status-rejected':'status-pending';
      summary.innerHTML='<article class="metric-card highlight"><span>Overall status</span><strong><span class="status-pill '+statusClassName+'">'+status+'</span></strong><small>'+Number(report.summary?.readyChecks||0)+' checks ready of '+Number(report.summary?.totalChecks||0)+'</small></article>'+
        '<article class="metric-card"><span>Launch blockers</span><strong>'+Number(report.summary?.blockerChecks||0)+'</strong><small>Must be resolved before launch</small></article>'+
        '<article class="metric-card"><span>Items needing attention</span><strong>'+Number(report.summary?.attentionChecks||0)+'</strong><small>Configuration decisions or setup</small></article>';
      $('launch-readiness-supply').innerHTML=[['Approved sellers',report.supply?.approvedVendors],['Pending applications',report.supply?.pendingVendors],['Active products',report.supply?.activeProducts],['Recorded orders',report.supply?.totalOrders]].map(([label,value])=>'<div><span>'+escapeHtml(label)+'</span><strong>'+Number(value||0).toLocaleString()+'</strong></div>').join('');
      $('launch-readiness-delivery').innerHTML='<strong>'+Number(report.delivery?.activeRates||0)+' active delivery rate(s)</strong><p>'+escapeHtml((report.delivery?.states||[]).join(' · ')||'No state/region coverage configured.')+'</p><p>Countries covered: '+escapeHtml((report.delivery?.countries||[]).join(', ')||'None')+'</p>';
      $('launch-readiness-payments').innerHTML='<p>Available at checkout: <strong>'+escapeHtml((report.payments?.availableMethods||[]).join(', '))+'</strong></p><p>Paystack mode: '+escapeHtml(report.payments?.paystackMode||'not configured')+'</p><p>Sandbox credentials: '+(report.payments?.paystackTestConfigured?'Configured':'Not configured')+'</p><p>Live processing: '+(report.payments?.paystackLiveConfigured?'Enabled':'Not enabled')+'</p><p>Bank transfer: '+(report.payments?.bankTransferConfigured?'Configured':'Not configured')+'</p><p>Cash on delivery: '+(report.payments?.cashOnDeliveryAvailable?'Available':'Unavailable')+'</p>';
      $('launch-readiness-commission').innerHTML=report.commission?.configured?'<strong>'+Number(report.commission.percentage).toFixed(2)+'%</strong><p>Marketplace commission policy is configured.</p>':'<strong>Not configured</strong><p>No commission rate is assumed. Set the intended policy in Store Settings if platform fee revenue is required.</p>';
      $('launch-readiness-checked').textContent='Checked '+date(report.checkedAt);
      checks.innerHTML=(report.checks||[]).map(item=>{
        const cls=item.status==='ready'?'status-approved':item.status==='blocker'?'status-rejected':'status-pending';
        const label=item.status==='ready'?'Ready':item.status==='blocker'?'Blocker':'Attention';
        const destination={'approved-vendors':'vendors','active-products':'products','delivery-coverage':'shipping-rates','bank-transfer':'store-settings','commission-policy':'store-settings','settlement-ledger':'payments','support-contact':'support-contacts'}[item.id];
        return '<article class="record-card"><div class="record-heading"><div><strong>'+escapeHtml(item.label)+'</strong><p>'+escapeHtml(item.detail)+'</p></div><span class="status-pill '+cls+'">'+label+'</span></div>'+(item.action?'<p class="muted"><strong>Next action:</strong> '+escapeHtml(item.action)+'</p>':'')+(destination?'<div class="record-actions"><button type="button" class="secondary-button" data-readiness-page="'+destination+'">Open workspace →</button></div>':'')+'</article>';
      }).join('')||'<div class="empty-state">No readiness checks are available.</div>';
    } catch(error) {
      summary.innerHTML='<div class="empty-state"><strong>Unable to load launch readiness</strong>'+escapeHtml(error.message)+'</div>';
      checks.innerHTML='';
    }
  }

  let renderServices = [];
  let renderSelectedService = '';

  async function loadNexaMailAdmin() {
    const health=$('nexamail-health-status'), details=$('nexamail-health-details'), metrics=$('nexamail-metrics'), list=$('nexamail-message-list');
    health.textContent='Checking'; health.className='status-pill status-pending'; details.textContent='Checking NexaMail API, database and Postal transport…';
    metrics.innerHTML='<div class="loading-state">Loading NexaMail activity…</div>'; list.innerHTML='<div class="loading-state">Loading email logs…</div>';
    try {
      const [h,data]=await Promise.all([api('/admin/integrations/nexamail/health'),api('/admin/integrations/nexamail/overview')]);
      const healthy=h.status==='ok'; health.textContent=healthy?'Operational':'Attention required'; health.className='status-pill '+(healthy?'status-approved':'status-pending');
      details.textContent='API: '+(h.status||'unknown')+' · Database: '+(h.database||'unknown')+' · Postal transport: '+(h.postal||'unknown')+' · Queue worker: '+(h.queueWorker||'unknown');
      const counts=Object.fromEntries((data.summary||[]).map(x=>[x.status,Number(x.count||0)]));
      const cards=[['Queued',counts.queued||0],['Sending',counts.sending||0],['Sent to Postal',counts.sent||0],['Delivered',counts.delivered||0],['Delayed / held',(counts.delayed||0)+(counts.held||0)],['Failed',counts.failed||0]];
      metrics.innerHTML=cards.map(([label,value])=>'<article class="metric-card"><span>'+escapeHtml(label)+'</span><strong>'+value.toLocaleString()+'</strong><small>NexaMail message records</small></article>').join('');
      $('nexamail-total').textContent=Number(data.total||0).toLocaleString()+' total messages';
      const rows=data.recent||[];
      list.innerHTML=rows.length?rows.map(row=>'<article class="record-card"><div class="record-main"><strong>'+escapeHtml(row.subject||'(no subject)')+'</strong><span>'+escapeHtml(row.recipient||'')+' · '+date(row.created_at)+'</span><small>Status: '+escapeHtml(row.status)+' · Attempts: '+Number(row.attempts||0)+(row.last_error?' · '+escapeHtml(row.last_error):'')+'</small></div><div class="record-actions">'+(row.status==='failed'?'<button class="secondary-button" type="button" data-nexamail-retry="'+escapeHtml(row.id)+'">Retry failed message</button>':'<span class="status-pill '+statusClass(row.status)+'">'+escapeHtml(row.status)+'</span>')+'</div></article>').join(''):'<div class="empty-state">No NexaMail messages have been recorded yet.</div>';
    } catch(error) {
      health.textContent='Not connected'; health.className='status-pill status-pending'; details.textContent=error.message||'NexaMail management is not configured.';
      metrics.innerHTML='<div class="empty-state">NexaMail monitoring is unavailable until the independent service and its admin connection are configured.</div>';
      list.innerHTML='<div class="empty-state">No email logs can be loaded while NexaMail is disconnected.</div>';
    }
  }
  async function retryNexaMailMessage(id,button) {
    if(!id||!confirm('Retry this failed transactional email?')) return;
    button.disabled=true; button.textContent='Queuing…';
    try { await api('/admin/integrations/nexamail/messages/'+encodeURIComponent(id)+'/retry',{method:'POST'}); showMessage('The failed message has been queued for another delivery attempt.'); await loadNexaMailAdmin(); }
    catch(error) { showMessage(error.message||'The message could not be retried.',true); button.disabled=false; button.textContent='Retry failed message'; }
  }

  async function loadRenderEnvironmentManager() {
    try {
      const status=await api('/admin/integrations/render/status');
      const badge=$('render-connection-status');
      badge.textContent=status.connected?'Connected':'Not connected';
      badge.className='status-pill '+(status.connected?'status-approved':'status-pending');
      $('render-connection-help').textContent=status.connected?'Connection encrypted · Connected '+date(status.connectedAt):'Generate a restricted API key in Render Account Settings, then connect it here once.';
      $('render-connection-form').hidden=status.connected;
      $('disconnect-render').hidden=!status.connected;
      if(!status.connected) {
        $('render-service-select').innerHTML='<option value="">Connect Render first</option>';
        $('render-service-select').disabled=true;$('save-render-env').disabled=true;$('deploy-render-service').disabled=true;
        $('render-env-list').innerHTML='<div class="empty-state">Connect Render to view service variables.</div>';
        $('render-variable-count').textContent='Not connected';
        return;
      }
      await loadRenderServices();
    } catch(error) { showMessage(error.message||'Unable to load Render connection.',true); }
  }

  async function loadRenderServices() {
    const result=await api('/admin/integrations/render/services');
    renderServices=result.services||[];
    const select=$('render-service-select');
    select.innerHTML=renderServices.map(service=>'<option value="'+escapeHtml(service.id)+'">'+escapeHtml(service.name)+'</option>').join('');
    if(renderSelectedService&&renderServices.some(service=>service.id===renderSelectedService))select.value=renderSelectedService;
    renderSelectedService=select.value||'';
    select.disabled=!renderServices.length;
    $('save-render-env').disabled=!renderSelectedService;
    $('deploy-render-service').disabled=!renderSelectedService;
    renderVariableList();
  }

  function renderVariableList() {
    const service=renderServices.find(item=>item.id===renderSelectedService);
    const list=$('render-env-list');
    if(!service) {list.innerHTML='<div class="empty-state">Select a service to view its variables.</div>';$('render-variable-count').textContent='0 variables';return;}
    if(service.error) {list.innerHTML='<div class="empty-state">'+escapeHtml(service.error)+'</div>';$('render-variable-count').textContent='Unavailable';return;}
    const keys=service.variables||[];
    $('render-variable-count').textContent=keys.length+' variable'+(keys.length===1?'':'s');
    list.innerHTML=keys.length?keys.map(key=>'<div class="render-env-row"><div><strong>'+escapeHtml(key)+'</strong><small>Value hidden for security</small></div><span class="render-env-mask" aria-label="Secret value hidden">••••••••••</span><button class="secondary-button danger-button" type="button" data-env-delete="'+escapeHtml(key)+'">Remove</button></div>').join(''):'<div class="empty-state">No direct environment variables found for this service.</div>';
  }

  async function saveRenderConnection(event) {
    event.preventDefault();
    const button=$('save-render-connection');button.disabled=true;button.textContent='Securing connection…';
    try {
      await api('/admin/integrations/render/connection',{method:'PUT',body:JSON.stringify({apiKey:$('render-api-key').value.trim()})});
      $('render-api-key').value='';
      showMessage('Render connected securely.');await loadRenderEnvironmentManager();
    } catch(error) {showMessage(error.message||'Unable to connect Render.',true);}
    finally {button.disabled=false;button.textContent='Connect Render securely';}
  }

  async function disconnectRender() {
    if(!confirm('Disconnect Render? Existing service variables will remain unchanged.'))return;
    try {await api('/admin/integrations/render/connection',{method:'DELETE'});renderServices=[];renderSelectedService='';showMessage('Render connection removed.');await loadRenderEnvironmentManager();}
    catch(error){showMessage(error.message||'Unable to disconnect Render.',true);}
  }

  async function saveRenderVariable(event) {
    event.preventDefault();
    const key=$('render-env-key').value.trim(),value=$('render-env-value').value;
    const button=$('save-render-env');button.disabled=true;button.textContent='Saving…';
    try {
      await api('/admin/integrations/render/services/'+encodeURIComponent(renderSelectedService)+'/env-vars/'+encodeURIComponent(key),{method:'PUT',body:JSON.stringify({value,deploy:$('render-env-deploy').checked})});
      $('render-env-value').value='';$('render-env-key').value='';
      showMessage($('render-env-deploy').checked?'Variable saved and service deployment started.':'Variable saved; deploy the service to apply it.');
      await loadRenderServices();
    } catch(error) {showMessage(error.message||'Unable to save environment variable.',true);}
    finally {button.disabled=!renderSelectedService;button.textContent='Save environment variable';}
  }

  async function removeRenderVariable(key) {
    if(!confirm('Remove '+key+' from this Render service? This may affect service availability.'))return;
    try {
      await api('/admin/integrations/render/services/'+encodeURIComponent(renderSelectedService)+'/env-vars/'+encodeURIComponent(key),{method:'DELETE'});
      showMessage(key+' removed. Deploy the service to apply the change.');await loadRenderServices();
    } catch(error){showMessage(error.message||'Unable to remove environment variable.',true);}
  }

  async function deployRenderService() {
    if(!renderSelectedService||!confirm('Deploy the selected NexaMarket service now?'))return;
    const button=$('deploy-render-service');button.disabled=true;
    try {await api('/admin/integrations/render/services/'+encodeURIComponent(renderSelectedService)+'/deploy',{method:'POST',body:'{}'});showMessage('Service deployment has been requested.');}
    catch(error){showMessage(error.message||'Unable to deploy service.',true);}
    finally {button.disabled=false;}
  }

  async function loadRewardsProgram() {
    const status=$('rewards-program-updated');
    status.textContent='Loading programme settings…';
    try {
      const p=await api('/rewards/admin/program');
      $('rewards-program-active').checked=Boolean(p.isActive);
      $('rewards-points-per-hundred').value=String(p.pointsPerHundredNaira??1);
      $('rewards-referrer-bonus').value=String(p.referrerBonusPoints??0);
      $('rewards-referred-bonus').value=String(p.referredBonusPoints??0);
      $('rewards-redemption-enabled').checked=Boolean(p.redemptionEnabled);
      $('rewards-points-per-naira').value=String(p.pointsPerNaira??0);
      $('rewards-minimum-redemption').value=String(p.minimumRedemptionPoints??1000);
      $('rewards-maximum-percent').value=String(p.maximumRedemptionPercent??20);
      status.textContent=p.updatedAt?'Last updated '+date(p.updatedAt):'Programme has not been configured.';
    } catch(error) { status.textContent='Unable to load programme settings.';showMessage(error.message||'Unable to load rewards settings.',true); }
  }
  async function saveRewardsProgram(event) {
    event.preventDefault();
    const button=$('save-rewards-program');button.disabled=true;
    try {
      const payload={
        isActive:$('rewards-program-active').checked,
        pointsPerHundredNaira:Number($('rewards-points-per-hundred').value),
        referrerBonusPoints:Number($('rewards-referrer-bonus').value),
        referredBonusPoints:Number($('rewards-referred-bonus').value),
        redemptionEnabled:$('rewards-redemption-enabled').checked,
        pointsPerNaira:Number($('rewards-points-per-naira').value),
        minimumRedemptionPoints:Number($('rewards-minimum-redemption').value),
        maximumRedemptionPercent:Number($('rewards-maximum-percent').value)
      };
      for(const [key,value] of Object.entries(payload))if(typeof value==='number'&&(!Number.isSafeInteger(value)||value<0))throw new Error('All reward values must be non-negative whole numbers.');
      if(payload.maximumRedemptionPercent>100)throw new Error('Maximum order discount cannot exceed 100%.');
      if(payload.redemptionEnabled&&(payload.pointsPerNaira<1||payload.minimumRedemptionPoints<1||payload.maximumRedemptionPercent<1))throw new Error('Set a positive points-per-₦1 rate, minimum redemption and maximum discount before enabling redemption.');
      
      const saved=await api('/rewards/admin/program',{method:'PATCH',body:JSON.stringify(payload)});
      $('rewards-program-updated').textContent='Last updated '+date(saved.updatedAt);
      showMessage('Loyalty and referral programme settings saved.');
    } catch(error) {showMessage(error.message||'Unable to save rewards settings.',true);}
    finally {button.disabled=false;}
  }

  async function loadStoreSettings() {
    try {
      const settings=await api('/store-settings/admin');
      storeSettings=settings;
      $('store-name').value=settings.storeName||'NexaMarket';
      $('store-tagline').value=settings.tagline||'';
      $('store-description').value=settings.description||'';
      $('store-logo-url').value=settings.logoUrl||'';
      $('store-announcement').value=settings.announcement||'';
      $('store-bank-name').value=settings.bankName||'';
      $('store-bank-account-name').value=settings.bankAccountName||'';
      $('store-bank-account-number').value=settings.bankAccountNumber||'';
      $('store-bank-instructions').value=settings.bankTransferInstructions||'';
      $('store-commission-percent').value=settings.platformCommissionPercent==null?'':String(settings.platformCommissionPercent);
      $('store-settings-updated').textContent=settings.updatedAt?'Last updated '+date(settings.updatedAt):'Settings have not been customised yet.';
    } catch(error) { showMessage(error.message,true); }
  }
  async function saveStoreSettings(event) {
    event.preventDefault();
    const button=$('save-store-settings'); button.disabled=true;
    try {
      const payload={storeName:$('store-name').value.trim(),tagline:$('store-tagline').value.trim(),description:$('store-description').value.trim()||null,logoUrl:$('store-logo-url').value.trim()||null,announcement:$('store-announcement').value.trim()||null,bankName:$('store-bank-name').value.trim()||null,bankAccountName:$('store-bank-account-name').value.trim()||null,bankAccountNumber:$('store-bank-account-number').value.trim()||null,bankTransferInstructions:$('store-bank-instructions').value.trim()||null,platformCommissionPercent:$('store-commission-percent').value.trim()===''?null:Number($('store-commission-percent').value)};
      if(payload.storeName.length<2) throw new Error('Store name must contain at least 2 characters.');
      if(payload.platformCommissionPercent!==null&&(!Number.isFinite(payload.platformCommissionPercent)||payload.platformCommissionPercent<0||payload.platformCommissionPercent>100||Math.round(payload.platformCommissionPercent*100)!==payload.platformCommissionPercent*100)) throw new Error('Seller commission must be between 0 and 100 with no more than 2 decimal places.');
      if(payload.logoUrl && new URL(payload.logoUrl).protocol!=='https:') throw new Error('The store logo URL must use HTTPS.');
      const settings=await api('/store-settings/admin',{method:'PATCH',body:JSON.stringify(payload)});
      storeSettings=settings; $('store-settings-updated').textContent='Last updated '+date(settings.updatedAt);
      showMessage('Storefront settings saved successfully.');
    } catch(error) { showMessage(error.message||'Unable to save storefront settings.',true); }
    finally { button.disabled=false; }
  }

  async function loadSupportContactSettings() {
    const email=$('support-contact-email'), phone=$('support-contact-phone'), updated=$('support-contact-updated');
    updated.textContent='Loading saved contact settings…';
    try {
      const settings=await api('/store-settings/admin');
      storeSettings=settings;
      email.value=settings.supportEmail||'';
      phone.value=settings.supportPhone||'';
      updated.textContent=settings.updatedAt?'Last updated '+date(settings.updatedAt):'No support contacts have been configured yet.';
    } catch(error) {
      updated.textContent='Unable to load support contacts.';
      showMessage(error.message,true);
    }
  }
  async function saveSupportContactSettings(event) {
    event.preventDefault();
    const button=$('save-support-contacts');
    const email=$('support-contact-email').value.trim();
    const phone=$('support-contact-phone').value.trim();
    if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {showMessage('Enter a valid support email address.',true);return;}
    if(phone && !/^\+?[0-9][0-9\s().-]{6,38}$/.test(phone)) {showMessage('Enter a valid support phone number, including its country code where applicable.',true);return;}
    if(!storeSettings) {showMessage('Refresh the saved support settings before updating them.',true);return;}
    button.disabled=true;
    try {
      const settings=await api('/store-settings/admin',{method:'PATCH',body:JSON.stringify({
        storeName:storeSettings.storeName||'NexaMarket',
        tagline:storeSettings.tagline||'Discover products from independent sellers',
        supportEmail:email||null,
        supportPhone:phone||null
      })});
      storeSettings=settings;
      $('support-contact-updated').textContent='Last updated '+date(settings.updatedAt);
      showMessage('Customer support contact settings saved and published.');
    } catch(error) {showMessage(error.message||'Unable to save support contacts.',true);}
    finally {button.disabled=false;}
  }

  async function loadSettlementReconciliation() {
    const list=$('settlement-reconciliation-list');
    if(!list)return;
    list.innerHTML='<div class="loading-state">Checking successful payments…</div>';
    try {
      const result=await api('/payments/admin/ledger-reconciliation');
      const payments=Array.isArray(result?.payments)?result.payments:[];
      const warning=result?.commissionConfigured
        ? '<p class="settings-help">Commission policy: <strong>'+Number(result.commissionPercent).toFixed(2)+'%</strong>. Reconciliation writes only missing, idempotent seller-ledger entries.</p>'
        : '<p class="settings-help"><strong>Commission policy is not configured.</strong> Set the approved percentage in Storefront Settings before posting any seller-ledger entries.</p>';
      if(!payments.length) {
        list.innerHTML=warning+'<div class="empty-state"><strong>No successful payments are missing seller-ledger entries</strong>Every successful payment with active seller allocations is represented in the seller ledger.</div>';
        return;
      }
      list.innerHTML=warning+payments.map(payment=>{
        const order=payment.order||{};
        const sellers=(order.vendorOrders||[]).map(group=>'<div><span>'+escapeHtml(group.vendor?.name||'Seller')+'</span><strong>'+money(group.subtotal)+'</strong></div>').join('');
        return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(order.orderNumber||'Order')+'</h3><p>'+escapeHtml(payment.provider||'Payment')+' · verified '+escapeHtml(date(payment.verifiedAt||payment.createdAt))+'</p></div><span class="status-pill status-pending">Ledger missing</span></div><div class="order-total"><span>Verified payment amount</span><strong>'+money(payment.amount)+'</strong></div><div class="detail-grid">'+sellers+'</div><div class="action-buttons"><button class="primary-button" type="button" data-settlement-reconcile="'+escapeHtml(payment.id)+'" '+(result.commissionConfigured?'':'disabled')+'>Post missing seller-ledger entries</button></div></article>';
      }).join('');
    } catch(error) {
      list.innerHTML='<div class="empty-state"><strong>Unable to load settlement reconciliation</strong>'+escapeHtml(error.message)+'</div>';
    }
  }

  async function reconcileSettlementLedger(id) {
    const button=document.querySelector('[data-settlement-reconcile="'+CSS.escape(id)+'"]');
    if(!confirm('Post the missing seller credit and marketplace commission entries for this already verified payment? This records ledger entries only; it does not transfer funds.'))return;
    if(button)button.disabled=true;
    try {
      const result=await api('/payments/admin/'+encodeURIComponent(id)+'/reconcile-ledger',{method:'POST'});
      showMessage(result.createdEntries>0?'Posted '+result.createdEntries+' seller-ledger entries. No funds were transferred.':'Ledger entries already existed; no duplicates were created.');
      await loadSettlementReconciliation();
    } catch(error) {
      showMessage(error.message||'Unable to reconcile seller ledger entries.',true);
      if(button)button.disabled=false;
    }
  }

  async function loadStalePaystackPayments() {
    const list=$('stale-paystack-list');
    if(!list)return;
    list.innerHTML='<div class="loading-state">Checking stale Paystack payments…</div>';
    try {
      const result=await api('/payments/admin/stale-paystack');
      const payments=Array.isArray(result?.payments)?result.payments:[];
      if(!payments.length) {
        list.innerHTML='<div class="empty-state"><strong>No stale Paystack payments found</strong>Unresolved Paystack payments older than 24 hours will appear here.</div>';
        return;
      }
      list.innerHTML=payments.map(payment=>{
        const ageHours=Math.max(0,Math.floor((Date.now()-new Date(payment.createdAt).getTime())/3600000));
        return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(payment.order?.orderNumber||'Order')+'</h3><p>Created '+escapeHtml(date(payment.createdAt))+' · '+ageHours+' hours unresolved</p></div><span class="status-pill status-pending">'+escapeHtml(payment.status)+'</span></div><div class="order-total"><span>Payment amount</span><strong>'+money(payment.amount)+'</strong></div><p class="settings-help">The provider reference remains private. Verification checks the original reference and amount against Paystack before changing marketplace records.</p><div class="action-buttons"><button class="primary-button" type="button" data-stale-paystack-verify="'+escapeHtml(payment.id)+'">Verify with Paystack</button></div></article>';
      }).join('');
    } catch(error) {
      list.innerHTML='<div class="empty-state"><strong>Unable to load stale Paystack payments</strong>'+escapeHtml(error.message)+'</div>';
    }
  }

  async function verifyStalePaystackPayment(id) {
    const button=document.querySelector('[data-stale-paystack-verify="'+CSS.escape(id)+'"]');
    if(!confirm('Verify this payment directly with Paystack? If Paystack confirms success, NexaMarket will reconcile the payment, order and seller ledger. This does not initiate a bank transfer.'))return;
    if(button)button.disabled=true;
    try {
      const result=await api('/payments/admin/stale-paystack/'+encodeURIComponent(id)+'/verify',{method:'POST'});
      showMessage(result.verified
        ? 'Paystack confirmed the payment. Marketplace payment and order records were reconciled.'
        : 'Paystack currently reports '+String(result.providerStatus||'an unresolved status')+'. No marketplace payment state was changed.');
      await Promise.all([loadStalePaystackPayments(),loadSettlementReconciliation(),loadManualPayments()]);
    } catch(error) {
      showMessage(error.message||'Unable to verify the stale Paystack payment.',true);
      if(button)button.disabled=false;
    }
  }

  async function loadManualPayments() {
    const list=$('manual-payment-list'); list.innerHTML='<div class="loading-state">Loading manual payments…</div>';
    try {
      manualPayments=await api('/payments/admin/manual');
      if(!Array.isArray(manualPayments)||!manualPayments.length){list.innerHTML='<div class="empty-state"><strong>No manual payments awaiting review</strong>New bank transfer references and COD orders awaiting cash confirmation will appear here.</div>';return;}
      list.innerHTML=manualPayments.map(payment=>{
        const order=payment.order||{}, customer=order.customer||{};
        const name=[customer.firstName,customer.lastName].filter(Boolean).join(' ')||'Customer';
        const bank=payment.provider==='BANK_TRANSFER';
        const details=bank?'<div class="detail-grid"><div><span>Transfer reference</span><strong>'+escapeHtml(payment.transferReference||'Not submitted')+'</strong></div><div><span>Verification state</span><strong>Awaiting independent bank confirmation</strong></div></div>':'<div class="detail-grid"><div><span>Cash collection</span><strong>Awaiting delivery and admin confirmation</strong></div><div><span>Verification rule</span><strong>All seller groups must be marked delivered</strong></div></div>';
        const canConfirm=bank?Boolean(payment.transferReference):Boolean(order.vendorOrders?.length)&&order.vendorOrders.every(group=>group.status==='DELIVERED');
        return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(order.orderNumber||'Order')+'</h3><p>'+escapeHtml(name)+' · '+escapeHtml(customer.email||'')+' · '+escapeHtml(date(payment.createdAt))+'</p></div><span class="status-pill status-pending">'+escapeHtml(payment.provider)+'</span></div><div class="order-total"><span>Order amount</span><strong>'+money(payment.amount)+'</strong></div>'+details+'<div class="action-buttons"><button class="primary-button" type="button" data-manual-payment-confirm="'+escapeHtml(payment.id)+'" '+(canConfirm?'':'disabled')+'>'+ (pendingManualConfirmId===payment.id?'Click again to confirm receipt':bank?'Review & confirm bank transfer':'Review & confirm cash collected') +'</button></div></article>';
      }).join('');
    } catch(error){list.innerHTML='<div class="empty-state"><strong>Unable to load manual payments</strong>'+escapeHtml(error.message)+'</div>';}
  }

  async function loadPayoutRequests() {
    const list=$('payout-request-list');
    if(!list)return;
    list.innerHTML='<div class="loading-state">Loading seller payout requests…</div>';
    const status=$('payout-status').value||'ALL';
    try {
      const data=await api('/vendors/admin/payouts?status='+encodeURIComponent(status));
      try {
        const readiness=await api('/store-settings/admin/launch-readiness');
        paystackLiveEnabled=readiness.payments?.paystackLiveConfigured===true;
      } catch { paystackLiveEnabled=false; }
      payoutRequests=Array.isArray(data)?data:[];
      renderPayoutRequests();
      await loadSettlementEligibility();
    } catch(error) {
      list.innerHTML='<div class="empty-state"><strong>Unable to load payout requests</strong>'+escapeHtml(error.message)+'</div>';
    }
  }

  async function loadSettlementEligibility() {
    const panel=$('settlement-eligibility-overview');
    if(!panel)return;
    panel.innerHTML='<div class="loading-state">Loading read-only settlement eligibility…</div>';
    try {
      const data=await api('/vendors/admin/payouts/eligibility');
      const sellers=Array.isArray(data.sellers)?data.sellers:[];
      panel.innerHTML='<div class="section-heading"><div><div class="eyebrow">READ-ONLY SETTLEMENT CONTROL</div><h2>Eligible seller balances</h2></div><span class="settings-help">Post-delivery hold: '+escapeHtml(data.holdHours)+' hours</span></div>'+
        '<div class="metric-grid"><article class="metric-card"><span>Approved sellers</span><strong>'+Number(data.sellerCount||0)+'</strong></article><article class="metric-card"><span>Eligible shipments</span><strong>'+Number(data.eligibleShipmentCount||0)+'</strong></article><article class="metric-card"><span>Eligible amount</span><strong>'+money(data.eligibleAmount)+'</strong></article></div>'+
        (sellers.length?'<div class="record-list">'+sellers.map(seller=>'<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(seller.vendorName)+'</h3><p>'+Number(seller.eligibleCount||0)+' eligible shipment(s)</p></div><strong>'+money(seller.eligibleAmount)+'</strong></div><div class="detail-grid"><div><span>Available to request</span><strong>'+money(seller.availableToRequest)+'</strong></div><div><span>Reserved in open requests</span><strong>'+money(seller.reserved)+'</strong></div></div></article>').join('')+'</div>':'<div class="empty-state">No approved sellers found.</div>')+
        '<p class="settings-help">'+escapeHtml(data.note||'Read-only overview. No money movement is performed.')+'</p>';
    } catch(error) {
      panel.innerHTML='<div class="empty-state"><strong>Eligibility overview unavailable</strong>'+escapeHtml(error.message)+'</div>';
    }
  }

  function renderPayoutRequests() {
    const list=$('payout-request-list');
    if(!payoutRequests.length) {
      list.innerHTML='<div class="empty-state"><strong>No payout requests found</strong>Seller requests will appear here after an approved seller submits a payout request.</div>';
      return;
    }
    list.innerHTML=payoutRequests.map(request=>{
      const vendor=request.vendor||{}, owner=vendor.owner||{};
      const history=(request.histories||[]).map(item=>'<div class="detail-grid"><div><span>'+escapeHtml(item.toStatus.replaceAll('_',' '))+' · '+escapeHtml(date(item.createdAt))+'</span><strong>'+escapeHtml(item.note||'Status updated')+'</strong></div></div>').join('');
      let actions='';
      if(request.status==='REQUESTED') {
        actions='<div class="action-buttons"><button class="primary-button" data-payout-action="approve" data-id="'+escapeHtml(request.id)+'">Approve request</button><button class="action-button danger" data-payout-action="reject" data-id="'+escapeHtml(request.id)+'">Decline</button><button class="secondary-button" data-payout-action="cancel" data-id="'+escapeHtml(request.id)+'">Cancel</button></div>';
      } else if(request.status==='APPROVED') {
        const transferStatus=request.transferStatus||'NOT_STARTED';
        const transferInfo=request.transferReference?'<div class="detail-grid"><div><span>Paystack transfer status</span><strong>'+escapeHtml(transferStatus.replaceAll('_',' '))+'</strong></div><div><span>Paystack reference</span><strong>'+escapeHtml(request.transferReference)+'</strong></div><div><span>Provider transfer code</span><strong>'+escapeHtml(request.transferCode||'—')+'</strong></div></div>'+(request.transferFailureReason?'<p class="settings-help">'+escapeHtml(request.transferFailureReason)+'</p>':''):'';
        let paystackAction='';
        if(!paystackLiveEnabled)paystackAction='<button class="secondary-button" type="button" disabled>Paystack transfers disabled in test mode</button>';
        else if(transferStatus==='OTP_REQUIRED')paystackAction='<button class="primary-button" data-payout-action="otp" data-id="'+escapeHtml(request.id)+'">Enter Paystack OTP</button><button class="secondary-button" data-payout-action="verify" data-id="'+escapeHtml(request.id)+'">Verify status</button>';
        else if(transferStatus==='UNKNOWN')paystackAction='<button class="primary-button" data-payout-action="verify" data-id="'+escapeHtml(request.id)+'">Verify Paystack transfer</button><button class="secondary-button" data-payout-action="paystack" data-id="'+escapeHtml(request.id)+'">Retry same reference</button>';
        else if(['PENDING','INITIATING','FINALIZING'].includes(transferStatus))paystackAction='<button class="primary-button" data-payout-action="verify" data-id="'+escapeHtml(request.id)+'">Verify Paystack transfer</button>';
        else paystackAction='<button class="primary-button" data-payout-action="paystack" data-id="'+escapeHtml(request.id)+'">Send with Paystack</button>';
        const transferActive=['PENDING','INITIATING','OTP_REQUIRED','FINALIZING','UNKNOWN'].includes(transferStatus);
        const externalAction=transferActive?'':'<button class="secondary-button" data-payout-action="paid" data-id="'+escapeHtml(request.id)+'">Record external settlement</button>';
        const cancelAction=transferActive?'':'<button class="secondary-button" data-payout-action="cancel" data-id="'+escapeHtml(request.id)+'">Cancel approval</button>';
        actions='<div class="action-buttons">'+paystackAction+externalAction+cancelAction+'</div>'+transferInfo+'<p class="settings-help">'+(paystackLiveEnabled?'Paystack transfers use marketplace Paystack balance only. Only start a transfer after checking the recipient and amount.':'Paystack is in test mode; bank verification and live transfers are disabled. Use the external bank process for any separately completed bank settlement.')+' Bank-transfer collections must be settled through the external bank process.</p>';
      }
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(vendor.name||'Seller')+'</h3><p>'+escapeHtml([owner.firstName,owner.lastName].filter(Boolean).join(' ')||'')+' · '+escapeHtml(owner.email||'')+' · '+escapeHtml(date(request.createdAt))+'</p></div><span class="status-pill '+statusClass(request.status)+'">'+escapeHtml(request.status.replaceAll('_',' '))+'</span></div><div class="order-total"><span>Requested settlement</span><strong>'+money(request.amount)+'</strong></div><div class="detail-grid"><div><span>Verified bank account</span><strong>'+escapeHtml(request.bankName)+' · '+escapeHtml(request.accountName)+'</strong></div><div><span>Account ending</span><strong>•••• '+escapeHtml(request.accountNumberLast4)+'</strong></div><div><span>External reference</span><strong>'+escapeHtml(request.externalReference||'Not settled')+'</strong></div><div><span>Reviewed by</span><strong>'+escapeHtml(request.reviewedById||'Awaiting review')+'</strong></div></div>'+(request.reviewNote?'<p class="settings-help">Admin note: '+escapeHtml(request.reviewNote)+'</p>':'')+actions+(history?'<details class="record-actions"><summary>View payout audit history</summary>'+history+'</details>':'')+'</article>';
    }).join('');
  }

  async function payoutAction(id, action) {
    const request=payoutRequests.find(item=>item.id===id);
    if(!request)return;
    let path='/vendors/admin/payouts/'+encodeURIComponent(id)+'/'+action;
    let method='PATCH';
    let payload=null;
    if(action==='approve') {
      if(!confirm('Approve this seller payout request? This reserves the funds but does not send money.'))return;
    } else if(action==='reject') {
      const note=prompt('Enter the reason for declining this payout request:');
      if(!note||note.trim().length<5)return;
      payload={note:note.trim()};
    } else if(action==='cancel') {
      const note=prompt('Enter the reason for cancelling this unsettled payout request:');
      if(!note||note.trim().length<5)return;
      payload={note:note.trim()};
    } else if(action==='paid') {
      if(!confirm('Confirm that the bank transfer has already been completed outside NexaMarket.'))return;
      const externalReference=prompt('Enter the external bank transfer reference:');
      if(!externalReference||externalReference.trim().length<5)return;
      const note=prompt('Add the settlement note (bank / date / reconciliation details):');
      if(!note||note.trim().length<5)return;
      payload={externalReference:externalReference.trim(),note:note.trim()};
    } else if(action==='paystack') {
      if(!confirm('This will immediately instruct Paystack to transfer NGN '+Number(request.amount).toLocaleString('en-NG',{minimumFractionDigits:2})+' from the marketplace Paystack balance to '+request.accountName+' at '+request.bankName+' (•••• '+request.accountNumberLast4+'). Continue?'))return;
      path='/vendors/admin/payouts/'+encodeURIComponent(id)+'/paystack-transfer';
      method='POST';
    } else if(action==='otp') {
      const otp=prompt('Enter the Paystack transfer approval OTP sent to the marketplace account owner. The code is sent directly to Paystack and is not stored.');
      if(!otp||!/^[0-9]{4,10}$/.test(otp.trim()))return;
      path='/vendors/admin/payouts/'+encodeURIComponent(id)+'/paystack-transfer/finalize';
      method='POST';
      payload={otp:otp.trim()};
    } else if(action==='verify') {
      path='/vendors/admin/payouts/'+encodeURIComponent(id)+'/paystack-transfer/verify';
      method='POST';
      if(!confirm('Check the latest status of this exact Paystack transfer reference?'))return;
    } else return;
    const buttons=document.querySelectorAll('[data-payout-action][data-id="'+CSS.escape(id)+'"]');
    buttons.forEach(button=>button.disabled=true);
    try {
      const result=await api(path,{method,...(payload?{body:JSON.stringify(payload)}:{})});
      if(action==='paystack'&&result.transferStatus==='OTP_REQUIRED')showMessage('Paystack requires OTP approval. Complete the transfer using the OTP action.');
      else if(action==='paystack'&&result.transferStatus==='PENDING')showMessage('Paystack accepted the transfer. NexaMarket will wait for a verified final status.');
      else if(action==='verify'&&result.transferStatus==='PENDING')showMessage('The transfer is still processing. It has not been marked paid.');
      else if(action==='verify'&&result.transferStatus==='UNKNOWN')showMessage('Paystack has not returned a conclusive status. Do not start a new transfer; verify this reference again.',true);
      else if(action==='paid')showMessage('External settlement recorded in the seller ledger.');
      else if(action==='verify'&&result.paid)showMessage('Paystack confirmed the transfer as successful.');
      else showMessage(result.message||'Payout request updated.');
      await loadPayoutRequests();
    } catch(error) {
      showMessage(error.message||'Unable to update payout request.',true);
      buttons.forEach(button=>button.disabled=false);
    }
  }


  async function exportAdminLedger() {
    const button=$('export-ledger');
    if(button)button.disabled=true;
    try {
      const all=[];
      const params=new URLSearchParams({page:'1',limit:'100'});
      const entryType=$('ledger-entry-type').value;
      const vendorId=$('ledger-vendor-id').value.trim();
      if(entryType)params.set('entryType',entryType);
      if(vendorId)params.set('vendorId',vendorId);
      const first=await api('/vendors/admin/ledger?'+params.toString());
      all.push(...(Array.isArray(first.items)?first.items:[]));
      const pages=Math.max(1,Number(first.pages||1));
      for(let page=2;page<=pages;page++){
        params.set('page',String(page));
        const next=await api('/vendors/admin/ledger?'+params.toString());
        all.push(...(Array.isArray(next.items)?next.items:[]));
      }
      const columns=['Created at (UTC)','Entry ID','Entry type','Vendor ID','Vendor name','Order number','Vendor order status','Amount','Currency','Payment provider','Payment reference','Description'];
      const cell=value=>'"'+String(value??'').replace(/"/g,'""')+'"';
      const rows=all.map(entry=>[new Date(entry.createdAt).toISOString(),entry.id,entry.entryType,entry.vendor?.id,entry.vendor?.name,entry.order?.orderNumber,entry.vendorOrder?.status,Number(entry.amount).toFixed(2),entry.currency,entry.payment?.provider,entry.payment?.providerRef,entry.description]);
      const blob=new Blob([[columns,...rows].map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8;'});
      const url=URL.createObjectURL(blob),anchor=document.createElement('a');
      anchor.href=url;anchor.download='nexamarket-admin-ledger-'+new Date().toISOString().slice(0,10)+'.csv';anchor.click();
      URL.revokeObjectURL(url);
      showMessage('Exported '+all.length+' ledger entries.');
    } catch(error) {
      showMessage(error.message||'Unable to export ledger.',true);
    } finally {
      if(button)button.disabled=false;
    }
  }

  async function loadAdminLedger() {
    const list=$('ledger-list'), summary=$('ledger-summary');
    if(!list||!summary)return;
    list.innerHTML='<div class="loading-state">Loading immutable ledger entries…</div>';
    summary.innerHTML='<div class="loading-state">Loading ledger totals…</div>';
    const params=new URLSearchParams({page:String(ledgerPage),limit:'25'});
    const entryType=$('ledger-entry-type').value;
    const vendorId=$('ledger-vendor-id').value.trim();
    if(entryType)params.set('entryType',entryType);
    if(vendorId)params.set('vendorId',vendorId);
    try {
      const [data,reconciliation]=await Promise.all([
        api('/vendors/admin/ledger?'+params.toString()),
        api('/vendors/admin/financial-summary')
      ]);
      ledgerEntries=Array.isArray(data.items)?data.items:[];
      ledgerTotals=Array.isArray(data.totalsByType)?data.totalsByType:[];
      ledgerPages=Math.max(1,Number(data.pages||1));
      const countByType=new Map(ledgerTotals.map(item=>[item.entryType,item]));
      const types=['SELLER_CREDIT','MARKETPLACE_COMMISSION','ADJUSTMENT_CREDIT','ADJUSTMENT_DEBIT','REFUND_REVERSAL','SELLER_PAYOUT','PAYOUT_REVERSAL'];
      summary.innerHTML=types.map(type=>{
        const item=countByType.get(type)||{amount:0,count:0};
        const label=type.replaceAll('_',' ').toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
        return '<article class="metric-card"><span>'+escapeHtml(label)+'</span><strong>'+money(item.amount)+'</strong><small>'+Number(item.count||0)+' immutable entries</small></article>';
      }).join('');
      const payoutSummary=$('ledger-payout-summary');
      if(payoutSummary){
        const payoutTypes=['REQUESTED','APPROVED','PAID','REJECTED','CANCELLED'];
        const payoutMap=new Map((reconciliation.payoutRequestsByStatus||[]).map(item=>[item.status,item]));
        payoutSummary.innerHTML=payoutTypes.map(status=>{
          const item=payoutMap.get(status)||{count:0,requestedAmount:0};
          return '<article class="metric-card"><span>'+escapeHtml(status.replaceAll('_',' '))+' requests</span><strong>'+money(item.requestedAmount)+'</strong><small>'+Number(item.count||0)+' requests · workflow amount</small></article>';
        }).join('');
      }
      const policy=$('ledger-policy-status');
      if(policy)policy.textContent=reconciliation.commissionPolicyPercent===null?'Commission policy: NOT CONFIGURED':'Commission policy: '+Number(reconciliation.commissionPolicyPercent).toFixed(2)+'%';
      const reconciliationNote=$('ledger-reconciliation-note');
      if(reconciliationNote)reconciliationNote.textContent=reconciliation.note||'Payout request totals are workflow amounts, not proof of bank settlement.';
      $('ledger-page-info').textContent='Page '+ledgerPage+' of '+ledgerPages+' · '+Number(data.total||0)+' entries';
      $('ledger-prev').disabled=ledgerPage<=1;
      $('ledger-next').disabled=ledgerPage>=ledgerPages;
      renderAdminLedger(data.note||'');
    } catch(error) {
      summary.innerHTML='<div class="empty-state"><strong>Unable to load ledger totals</strong>'+escapeHtml(error.message)+'</div>';
      list.innerHTML='<div class="empty-state"><strong>Unable to load ledger entries</strong>'+escapeHtml(error.message)+'</div>';
    }
  }
  function renderAdminLedger(note) {
    const list=$('ledger-list');
    if(!ledgerEntries.length) {
      list.innerHTML='<div class="empty-state"><strong>No ledger entries recorded</strong>No seller credits, commissions or adjustments have been posted. The ledger foundation is ready, but settlement rules remain inactive.</div>';
      return;
    }
    list.innerHTML=ledgerEntries.map(entry=>{
      const payment=entry.payment||{}, vendor=entry.vendor||{}, order=entry.order||{};
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(vendor.name||'Seller')+'</h3><p>'+escapeHtml(order.orderNumber||'Order unavailable')+' · '+escapeHtml(date(entry.createdAt))+'</p></div><span class="status-pill">'+escapeHtml(entry.entryType.replaceAll('_',' '))+'</span></div><div class="detail-grid"><div><span>Amount</span><strong>'+money(entry.amount)+' '+escapeHtml(entry.currency||'NGN')+'</strong></div><div><span>Payment provider</span><strong>'+escapeHtml(payment.provider||'—')+'</strong></div><div><span>Payment reference</span><strong>'+escapeHtml(payment.providerRef||'—')+'</strong></div><div><span>Vendor ID</span><strong>'+escapeHtml(vendor.id||'—')+'</strong></div><div><span>Fulfilment</span><strong>'+escapeHtml(entry.vendorOrder?.status||'—')+'</strong></div><div><span>Entry ID</span><strong>'+escapeHtml(entry.id)+'</strong></div></div>'+(entry.description?'<p class="settings-help">'+escapeHtml(entry.description)+'</p>':'')+'</article>';
    }).join('');
  }

  async function loadRefundRequests() {
    const list=$('refund-request-list');
    if(!list)return;
    list.innerHTML='<div class="loading-state">Loading refund requests…</div>';
    try { refundRequests=await api('/payments/admin/refunds'); renderRefundRequests(); }
    catch(error){list.innerHTML='<div class="empty-state"><strong>Unable to load refund requests</strong>'+escapeHtml(error.message)+'</div>';}
  }
  function renderRefundRequests() {
    const list=$('refund-request-list');
    if(!list)return;
    if(!refundRequests.length){list.innerHTML='<div class="empty-state"><strong>No refund requests</strong>Open a refund review from a successfully paid order.</div>';return;}
    list.innerHTML=refundRequests.map(refund=>{
      const payment=refund.payment||{},order=payment.order||{},customer=order.customer||{};
      const name=[customer.firstName,customer.lastName].filter(Boolean).join(' ')||'Customer';
      let actions='';
      if(refund.status==='REQUESTED') actions='<div class="refund-actions"><label>Resolution note<textarea rows="2" data-refund-note="'+escapeHtml(refund.id)+'" placeholder="Reason if rejecting, or notes for processing"></textarea></label><div class="action-buttons"><button class="action-button" data-refund-update="'+escapeHtml(refund.id)+'" data-refund-status="PROCESSING">Mark processing</button><button class="action-button danger" data-refund-update="'+escapeHtml(refund.id)+'" data-refund-status="REJECTED">Reject</button></div></div>';
      else if(refund.status==='PROCESSING') actions='<div class="refund-actions"><label>External refund reference<input data-refund-reference="'+escapeHtml(refund.id)+'" maxlength="120" placeholder="Bank / provider refund reference"></label><label>Resolution note<textarea rows="2" data-refund-note="'+escapeHtml(refund.id)+'" placeholder="Optional settlement details"></textarea></label><div class="action-buttons"><button class="action-button" data-refund-update="'+escapeHtml(refund.id)+'" data-refund-status="COMPLETED">Confirm refund sent</button><button class="action-button danger" data-refund-update="'+escapeHtml(refund.id)+'" data-refund-status="REJECTED">Reject</button></div><small class="settings-help">Confirm only after the funds have actually been returned.</small></div>';
      else if(refund.externalReference) actions='<p class="settings-help">Settlement reference: <strong>'+escapeHtml(refund.externalReference)+'</strong></p>';
      return '<article class="record-card"><div class="record-head"><div><h3>'+escapeHtml(order.orderNumber||'Order refund')+'</h3><p>'+escapeHtml(name)+' · '+escapeHtml(customer.email||'')+' · Requested '+escapeHtml(date(refund.requestedAt))+'</p></div><span class="status-pill '+(refund.status==='COMPLETED'?'status-approved':refund.status==='REJECTED'?'status-rejected':refund.status==='PROCESSING'?'status-processing':'status-pending')+'">'+escapeHtml(refund.status)+'</span></div><div class="detail-grid"><div><span>Provider</span><strong>'+escapeHtml(payment.provider||'—')+'</strong></div><div><span>Payment reference</span><strong>'+escapeHtml(payment.providerRef||'—')+'</strong></div><div><span>Refund amount</span><strong>'+money(refund.amount)+' '+escapeHtml(refund.currency||'NGN')+'</strong></div><div><span>Reason</span><strong>'+escapeHtml(refund.reason)+'</strong></div><div><span>Requested by</span><strong>'+escapeHtml(refund.requestedById)+'</strong></div><div><span>Processed at</span><strong>'+escapeHtml(date(refund.processedAt))+'</strong></div></div>'+(refund.resolutionNote?'<p class="settings-help">Resolution: '+escapeHtml(refund.resolutionNote)+'</p>':'')+actions+'</article>';
    }).join('');
  }
  async function requestRefund(paymentId) {
    const reason=document.querySelector('[data-refund-reason="'+CSS.escape(paymentId)+'"]')?.value.trim()||'';
    const button=document.querySelector('[data-refund-request="'+CSS.escape(paymentId)+'"]');
    if(button)button.disabled=true;
    try {
      await api('/payments/admin/'+encodeURIComponent(paymentId)+'/refund',{method:'POST',body:JSON.stringify({reason})});
      showMessage('Refund review opened. This action does not move money.');
      await loadRefundRequests(); await loadOrders();
    } catch(error){showMessage(error.message,true);if(button)button.disabled=false;}
  }
  async function updateRefundRequest(id,status) {
    const note=document.querySelector('[data-refund-note="'+CSS.escape(id)+'"]')?.value.trim()||'';
    const reference=document.querySelector('[data-refund-reference="'+CSS.escape(id)+'"]')?.value.trim()||'';
    const button=document.querySelector('[data-refund-update="'+CSS.escape(id)+'"][data-refund-status="'+CSS.escape(status)+'"]');
    if(button)button.disabled=true;
    try {
      await api('/payments/admin/refunds/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify({status,externalReference:reference||undefined,resolutionNote:note||undefined})});
      showMessage(status==='COMPLETED'?'Refund settlement recorded.':status==='PROCESSING'?'Refund marked as processing.':'Refund request rejected.');
      await loadRefundRequests(); await loadOrders();
    } catch(error){showMessage(error.message,true);if(button)button.disabled=false;}
  }

  async function confirmManualPayment(id) {
    if(pendingManualConfirmId!==id){pendingManualConfirmId=id;loadManualPayments();showMessage('Review the order and click the confirmation button once more only after verifying receipt.');return;}
    pendingManualConfirmId=null;
    try { await api('/payments/admin/manual/'+encodeURIComponent(id)+'/confirm',{method:'POST'}); showMessage('Payment confirmation saved.'); loadManualPayments(); }
    catch(error){showMessage(error.message,true);}
  }

  function applyAppearance() {
    const theme=localStorage.getItem('nexa_admin_theme')||'light';
    const density=localStorage.getItem('nexa_admin_density')||'comfortable';
    document.body.dataset.theme=theme;
    document.body.dataset.density=density;
    if($('admin-theme'))$('admin-theme').value=theme;
    if($('admin-density'))$('admin-density').value=density;
  }
  async function loadAdminProfile() {
    try {
      const profile=await api('/auth/me');
      if(profile.role!=='ADMIN')throw new Error('Administrator access is required.');
      currentUser=profile;
      $('admin-first-name').value=profile.firstName||'';
      $('admin-last-name').value=profile.lastName||'';
      $('admin-email').value=profile.email||'';
      $('admin-profile-summary-name').textContent=[profile.firstName,profile.lastName].filter(Boolean).join(' ')||'Administrator';
      $('admin-profile-summary-email').textContent=profile.email||'Not available';
      $('user-name').textContent=[profile.firstName,profile.lastName].filter(Boolean).join(' ')||'Administrator';
      $('welcome-name').textContent=profile.firstName||'Administrator';
      $('user-avatar').textContent=(profile.firstName||'A').slice(0,1).toUpperCase();$('account-menu-avatar').textContent=(profile.firstName||'A').slice(0,1).toUpperCase();$('account-menu-name').textContent=[profile.firstName,profile.lastName].filter(Boolean).join(' ')||'Administrator';
      applyAppearance();
      const security=await api('/auth/admin-mfa/status');
      $('admin-mfa-status').textContent=security.enabled?'Enabled · '+security.recoveryCodesRemaining+' unused recovery codes':'Not enabled';
      $('admin-mfa-status').classList.toggle('security-good',security.enabled);
    } catch(error){showMessage(error.message,true);}
  }
  async function saveAdminProfile(event) {
    event.preventDefault();
    const button=$('save-admin-profile');button.disabled=true;
    try {
      const firstName=$('admin-first-name').value.trim(),lastName=$('admin-last-name').value.trim();
      if(!firstName||!lastName)throw new Error('Enter both first and last name.');
      const profile=await api('/auth/admin/profile',{method:'PATCH',body:JSON.stringify({firstName,lastName})});
      currentUser=profile;
      $('user-name').textContent=firstName+' '+lastName;$('welcome-name').textContent=firstName;
      $('user-avatar').textContent=firstName.slice(0,1).toUpperCase();$('account-menu-avatar').textContent=firstName.slice(0,1).toUpperCase();$('account-menu-name').textContent=firstName+' '+lastName;
      showMessage('Administrator profile updated.');
    } catch(error){showMessage(error.message,true);}
    finally{button.disabled=false;}
  }
  async function changeAdminPassword(event) {
    event.preventDefault();
    const button=$('change-admin-password');button.disabled=true;
    try {
      const currentPassword=$('admin-current-password').value;
      const newPassword=$('admin-new-password').value;
      if(newPassword!==$('admin-confirm-password').value)throw new Error('The new password confirmation does not match.');
      if(newPassword.length<12)throw new Error('The new password must contain at least 12 characters.');
      await api('/auth/admin/password',{method:'PATCH',body:JSON.stringify({currentPassword,newPassword})});
      $('admin-password-form').reset();
      showMessage('Password updated successfully. Sign in again with your new password after your current session expires.');
    } catch(error){showMessage(error.message,true);}
    finally{button.disabled=false;}
  }

  let merchandisingProducts = [];
  let editingCouponId = null;
  function resetCouponForm() {
    editingCouponId=null;
    $('coupon-form').reset();
    $('coupon-form-title').textContent='Create a coupon';
    $('coupon-code').disabled=false;
    $('coupon-type').disabled=false;
    $('coupon-active').checked=false;
    $('coupon-min-order').value='0';
    $('coupon-customer-limit').value='1';
    $('coupon-save').textContent='Create coupon';
    $('coupon-cancel-edit').hidden=true;
  }
  async function loadCoupons() {
    $('coupon-list').innerHTML='<div class="loading-state">Loading coupons…</div>';
    try {
      const rows=await api('/coupons/admin');
      const coupons=Array.isArray(rows)?rows:[];
      $('coupon-count').textContent=coupons.length+' coupon(s)';
      $('coupon-list').innerHTML=coupons.length?coupons.map(c=>{
        const discount=c.discountType==='PERCENTAGE'?Number(c.discountValue)+'% off':money(c.discountValue)+' off';
        const usage=Number(c.usedCount||0)+' / '+(c.usageLimit==null?'Unlimited':Number(c.usageLimit))+' used';
        const active=Boolean(c.isActive);
        return '<article class="record-card merchandising-record"><div class="record-main"><strong>'+escapeHtml(c.code)+' · '+escapeHtml(discount)+'</strong><span>'+escapeHtml(c.description||'No description')+'</span><small>'+date(c.startsAt)+' → '+date(c.endsAt)+' · Minimum '+money(c.minOrderValue)+' · '+usage+' · '+Number(c.perCustomerLimit)+' per customer</small></div><div class="record-actions"><span class="status-pill '+(active?'status-active':'status-archived')+'">'+(active?'Enabled':'Disabled')+'</span><button class="secondary-button" type="button" data-coupon-edit="'+escapeHtml(c.id)+'">Edit</button><button class="secondary-button" type="button" data-coupon-toggle="'+escapeHtml(c.id)+'" data-enabled="'+String(active)+'">'+(active?'Pause':'Activate')+'</button><button class="secondary-button" type="button" data-coupon-redemptions="'+escapeHtml(c.id)+'">Usage</button></div><div id="coupon-redemptions-'+escapeHtml(c.id)+'" class="coupon-redemptions" hidden></div></article>';
      }).join(''):'<div class="empty-state">No coupons created yet. Create your first discount code above.</div>';
    } catch(error) {
      $('coupon-list').innerHTML='<div class="empty-state">'+escapeHtml(error.message)+'</div>';
      showMessage(error.message,true);
    }
  }
  $('coupon-form')?.addEventListener('submit',async event=>{
    event.preventDefault();
    const button=$('coupon-save');button.disabled=true;
    try {
      const startsAt=new Date($('coupon-start').value),endsAt=new Date($('coupon-end').value);
      const payload={
        description:$('coupon-description').value.trim(),
        discountValue:$('coupon-value').value,
        maxDiscount:$('coupon-max-discount').value||null,
        minOrderValue:$('coupon-min-order').value,
        usageLimit:$('coupon-usage-limit').value||null,
        perCustomerLimit:Number($('coupon-customer-limit').value),
        startsAt:startsAt.toISOString(),endsAt:endsAt.toISOString(),
        isActive:$('coupon-active').checked
      };
      if(editingCouponId) {
        await api('/coupons/admin/'+encodeURIComponent(editingCouponId),{method:'PATCH',body:JSON.stringify(payload)});
        showMessage('Coupon updated.');
      } else {
        await api('/coupons/admin',{method:'POST',body:JSON.stringify({ ...payload, code:$('coupon-code').value.trim().toUpperCase(), discountType:$('coupon-type').value })});
        showMessage('Coupon created.');
      }
      resetCouponForm();await loadCoupons();
    } catch(error){showMessage(error.message,true);}
    finally{button.disabled=false;}
  });
  $('coupon-cancel-edit')?.addEventListener('click',resetCouponForm);
  $('coupon-list')?.addEventListener('click',async event=>{
    const edit=event.target.closest('[data-coupon-edit]');
    if(edit){
      try{
        const rows=await api('/coupons/admin');const c=rows.find(item=>item.id===edit.dataset.couponEdit);if(!c)throw new Error('Coupon not found.');
        editingCouponId=c.id;$('coupon-form-title').textContent='Edit '+c.code;$('coupon-code').value=c.code;$('coupon-code').disabled=true;$('coupon-type').value=c.discountType;$('coupon-type').disabled=true;
        $('coupon-value').value=c.discountValue;$('coupon-description').value=c.description||'';$('coupon-max-discount').value=c.maxDiscount??'';$('coupon-min-order').value=c.minOrderValue??0;$('coupon-usage-limit').value=c.usageLimit??'';$('coupon-customer-limit').value=c.perCustomerLimit;
        $('coupon-start').value=localDateTime(c.startsAt);$('coupon-end').value=localDateTime(c.endsAt);$('coupon-active').checked=Boolean(c.isActive);
        $('coupon-save').textContent='Save changes';$('coupon-cancel-edit').hidden=false;$('page-coupons').scrollIntoView({behavior:'smooth',block:'start'});
      }catch(error){showMessage(error.message,true);}
      return;
    }
    const toggle=event.target.closest('[data-coupon-toggle]');
    if(toggle){
      toggle.disabled=true;
      try{await api('/coupons/admin/'+encodeURIComponent(toggle.dataset.couponToggle),{method:'PATCH',body:JSON.stringify({isActive:toggle.dataset.enabled!=='true'})});showMessage('Coupon status updated.');await loadCoupons();}
      catch(error){showMessage(error.message,true);toggle.disabled=false;}
      return;
    }
    const usage=event.target.closest('[data-coupon-redemptions]');
    if(usage){
      const panel=$('coupon-redemptions-'+usage.dataset.couponRedemptions);panel.hidden=false;panel.innerHTML='<div class="loading-state">Loading redemption history…</div>';
      try{const rows=await api('/coupons/admin/'+encodeURIComponent(usage.dataset.couponRedemptions)+'/redemptions');panel.innerHTML=rows.length?'<strong>Redemption history</strong>'+rows.map(r=>'<p>'+escapeHtml(r.user.firstName+' '+r.user.lastName)+' · '+escapeHtml(r.user.email)+' · '+escapeHtml(r.order.orderNumber)+' · '+escapeHtml(r.status)+' · '+money(r.discountAmount)+' · '+date(r.createdAt)+'</p>').join(''):'<p>No redemptions recorded.</p>';}
      catch(error){panel.textContent=error.message;}
    }
  });
  $('refresh-coupons')?.addEventListener('click',loadCoupons);

  async function loadMerchandising() {
    $('featured-placement-list').innerHTML='<div class="loading-state">Loading featured placements…</div>';
    $('flash-sale-list').innerHTML='<div class="loading-state">Loading flash sales…</div>';
    try {
      const [catalogue,featured,sales]=await Promise.all([
        fetch(API+'/products?limit=50&sort=newest').then(async r=>{if(!r.ok)throw new Error('Product catalogue could not be loaded.');return r.json();}),
        api('/merchandising/admin/featured'),
        api('/merchandising/admin/flash-sales')
      ]);
      merchandisingProducts=Array.isArray(catalogue.items)?catalogue.items:[];
      const options='<option value="">Choose an approved product</option>'+merchandisingProducts.map(p=>'<option value="'+escapeHtml(p.id)+'">'+escapeHtml(p.name)+' · '+money(p.price)+' · stock '+Number(p.stock||0)+'</option>').join('');
      $('featured-product').innerHTML=options;
      $('flash-product').innerHTML=options;
      renderFeaturedPlacements(featured);
      renderFlashSales(sales);
    } catch(error) {
      $('featured-placement-list').innerHTML='<div class="empty-state">'+escapeHtml(error.message)+'</div>';
      $('flash-sale-list').innerHTML='<div class="empty-state">'+escapeHtml(error.message)+'</div>';
      showMessage(error.message,true);
    }
  }
  function renderFeaturedPlacements(items) {
    const rows=Array.isArray(items)?items:[];
    $('featured-count').textContent=rows.length+' placement(s)';
    $('featured-placement-list').innerHTML=rows.length?rows.map(item=>'<article class="record-card merchandising-record"><div class="record-main"><strong>'+escapeHtml(item.title)+'</strong><span>'+escapeHtml(item.product?.name||'Product unavailable')+' · Position '+Number(item.position)+'</span><small>'+date(item.startsAt)+' → '+(item.endsAt?date(item.endsAt):'No end date')+' · '+(item.history?.length||0)+' audit event(s)</small></div><div class="record-actions"><span class="status-pill '+(item.isActive?'status-active':'status-archived')+'">'+(item.isActive?'Enabled':'Disabled')+'</span><button class="secondary-button" type="button" data-featured-toggle="'+escapeHtml(item.id)+'" data-enabled="'+String(item.isActive)+'">'+(item.isActive?'Disable':'Enable')+'</button></div></article>').join(''):'<div class="empty-state">No featured placements configured yet.</div>';
  }
  function renderFlashSales(items) {
    const rows=Array.isArray(items)?items:[];
    $('flash-sale-count').textContent=rows.length+' campaign(s)';
    $('flash-sale-list').innerHTML=rows.length?rows.map(sale=>'<article class="record-card merchandising-record"><div class="record-main"><strong>'+escapeHtml(sale.title)+'</strong><span>'+((sale.items||[]).length)+' product(s) · '+(sale.items||[]).map(item=>escapeHtml(item.product?.name||'Product')).join(', ')+'</span><small>'+date(sale.startsAt)+' → '+date(sale.endsAt)+' · '+(sale.history?.length||0)+' audit event(s)</small></div><div class="record-actions"><span class="status-pill '+(sale.isActive?'status-active':'status-archived')+'">'+(sale.isActive?'Enabled':'Draft / disabled')+'</span><button class="secondary-button" type="button" data-flash-toggle="'+escapeHtml(sale.id)+'" data-enabled="'+String(sale.isActive)+'">'+(sale.isActive?'Disable':'Enable')+'</button></div></article>').join(''):'<div class="empty-state">No flash-sale campaigns configured yet.</div>';
  }
  $('featured-placement-form').addEventListener('submit',async event=>{
    event.preventDefault();
    const button=event.currentTarget.querySelector('button[type="submit"]');button.disabled=true;
    try {
      const startsAt=new Date($('featured-start').value),endsRaw=$('featured-end').value;
      await api('/merchandising/admin/featured',{method:'POST',body:JSON.stringify({title:$('featured-title').value.trim(),productId:$('featured-product').value,startsAt:startsAt.toISOString(),endsAt:endsRaw?new Date(endsRaw).toISOString():null,position:Number($('featured-position').value),isActive:true})});
      event.currentTarget.reset();$('featured-position').value='0';showMessage('Featured placement saved.');await loadMerchandising();
    } catch(error){showMessage(error.message,true);}
    finally{button.disabled=false;}
  });
  $('flash-sale-form').addEventListener('submit',async event=>{
    event.preventDefault();
    const button=event.currentTarget.querySelector('button[type="submit"]');button.disabled=true;
    try {
      const startsAt=new Date($('flash-start').value),endsAt=new Date($('flash-end').value);
      await api('/merchandising/admin/flash-sales',{method:'POST',body:JSON.stringify({title:$('flash-title').value.trim(),description:$('flash-description').value.trim(),startsAt:startsAt.toISOString(),endsAt:endsAt.toISOString(),isActive:false,items:[{productId:$('flash-product').value,salePrice:$('flash-price').value,quantityLimit:Number($('flash-quantity').value)}]})});
      event.currentTarget.reset();showMessage('Flash-sale campaign saved as a draft. Enable it when you are ready to run the scheduled promotion.');await loadMerchandising();
    } catch(error){showMessage(error.message,true);}
    finally{button.disabled=false;}
  });
  $('featured-placement-list').addEventListener('click',async event=>{
    const button=event.target.closest('[data-featured-toggle]');if(!button)return;
    button.disabled=true;
    try{await api('/merchandising/admin/featured/'+encodeURIComponent(button.dataset.featuredToggle),{method:'PATCH',body:JSON.stringify({isActive:button.dataset.enabled!=='true'})});showMessage('Featured placement updated.');await loadMerchandising();}
    catch(error){showMessage(error.message,true);button.disabled=false;}
  });
  $('flash-sale-list').addEventListener('click',async event=>{
    const button=event.target.closest('[data-flash-toggle]');if(!button)return;
    button.disabled=true;
    try{
      await api('/merchandising/admin/flash-sales/'+encodeURIComponent(button.dataset.flashToggle),{method:'PATCH',body:JSON.stringify({isActive:button.dataset.enabled!=='true'})});
      showMessage('Flash-sale campaign updated.');await loadMerchandising();
    }catch(error){showMessage(error.message,true);button.disabled=false;}
  });
  $('refresh-merchandising').addEventListener('click',loadMerchandising);

  $('login-form').addEventListener('submit',login);
  $('mfa-code-form').addEventListener('submit',submitAdminMfa);
  $('mfa-continue').addEventListener('click',async()=>{if(!pendingMfaSession)return;try{await activateAdminSession(pendingMfaSession);pendingMfaSession=null;}catch(error){$('mfa-error').textContent=error.message;$('mfa-error').hidden=false;}});
  $('admin-profile-form').addEventListener('submit',saveAdminProfile);
  $('store-settings-form').addEventListener('submit',saveStoreSettings);
  $('rewards-program-form')?.addEventListener('submit',saveRewardsProgram);
  $('refresh-rewards-program')?.addEventListener('click',loadRewardsProgram);
  $('support-contact-form').addEventListener('submit',saveSupportContactSettings);
  $('refresh-support-contacts').addEventListener('click',loadSupportContactSettings);
  $('refresh-manual-payments').addEventListener('click',()=>{loadManualPayments();loadSettlementReconciliation();});
  $('refresh-stale-paystack')?.addEventListener('click',loadStalePaystackPayments);
  $('stale-paystack-list')?.addEventListener('click',event=>{const button=event.target.closest('[data-stale-paystack-verify]');if(button)verifyStalePaystackPayment(button.dataset.stalePaystackVerify);});
  $('refresh-ledger-reconciliation')?.addEventListener('click',loadSettlementReconciliation);
  $('refresh-payouts')?.addEventListener('click',loadPayoutRequests);
  $('payout-status')?.addEventListener('change',loadPayoutRequests);
  $('payout-request-list')?.addEventListener('click',event=>{const button=event.target.closest('[data-payout-action]');if(button)payoutAction(button.dataset.id,button.dataset.payoutAction);});
  $('export-ledger')?.addEventListener('click',exportAdminLedger);
  $('refresh-ledger').addEventListener('click',loadAdminLedger);
  $('filter-ledger').addEventListener('click',()=>{ledgerPage=1;loadAdminLedger();});
  $('ledger-prev').addEventListener('click',()=>{if(ledgerPage>1){ledgerPage--;loadAdminLedger();}});
  $('ledger-next').addEventListener('click',()=>{if(ledgerPage<ledgerPages){ledgerPage++;loadAdminLedger();}});

  $('manual-payment-list').addEventListener('click',event=>{const button=event.target.closest('[data-manual-payment-confirm]');if(button)confirmManualPayment(button.dataset.manualPaymentConfirm);});
  $('settlement-reconciliation-list')?.addEventListener('click',event=>{const button=event.target.closest('[data-settlement-reconcile]');if(button)reconcileSettlementLedger(button.dataset.settlementReconcile);});
  $('refresh-refunds').addEventListener('click',loadRefundRequests);
  $('refund-request-list').addEventListener('click',event=>{const button=event.target.closest('[data-refund-update]');if(button)updateRefundRequest(button.dataset.refundUpdate,button.dataset.refundStatus);});
  $('order-list').addEventListener('click',event=>{const button=event.target.closest('[data-refund-request]');if(button)requestRefund(button.dataset.refundRequest);});
  $('shipping-rate-form').addEventListener('submit',saveShippingRate);
  $('refresh-shipping-rates').addEventListener('click',loadShippingRates);
  $('cancel-shipping-edit').addEventListener('click',resetShippingForm);
  $('shipping-rate-list').addEventListener('click',event=>{
    const edit=event.target.closest('[data-shipping-edit]');if(edit){editShippingRate(edit.dataset.shippingEdit);return;}
    const off=event.target.closest('[data-shipping-deactivate]');if(off){deactivateShippingRate(off.dataset.shippingDeactivate,false);return;}
    const on=event.target.closest('[data-shipping-reactivate]');if(on)deactivateShippingRate(on.dataset.shippingReactivate,true);
  });
  $('render-connection-form').addEventListener('submit',saveRenderConnection);
  $('disconnect-render').addEventListener('click',disconnectRender);
  $('refresh-render-env').addEventListener('click',loadRenderEnvironmentManager);
  $('refresh-nexamail')?.addEventListener('click',loadNexaMailAdmin);
  $('nexamail-message-list')?.addEventListener('click',event=>{const button=event.target.closest('[data-nexamail-retry]');if(button)retryNexaMailMessage(button.dataset.nexamailRetry,button);});
  $('render-service-select').addEventListener('change',()=>{renderSelectedService=$('render-service-select').value;renderVariableList();});
  $('render-env-form').addEventListener('submit',saveRenderVariable);
  $('render-env-list').addEventListener('click',event=>{const button=event.target.closest('[data-env-delete]');if(button)removeRenderVariable(button.dataset.envDelete);});
  $('deploy-render-service').addEventListener('click',deployRenderService);
  $('admin-password-form').addEventListener('submit',changeAdminPassword);
  $('refresh-admin-profile').addEventListener('click',loadAdminProfile);
  $('refresh-store-settings').addEventListener('click',loadStoreSettings);
  $('refresh-agreement-acceptances').addEventListener('click',loadAgreementAcceptances);
  $('agreement-type').addEventListener('change',()=>{agreementPage=1;loadAgreementAcceptances();});
  $('agreement-prev').addEventListener('click',()=>{if(agreementPage>1){agreementPage--;loadAgreementAcceptances();}});
  $('agreement-next').addEventListener('click',()=>{if(agreementPage<agreementPages){agreementPage++;loadAgreementAcceptances();}});
  $('admin-theme').addEventListener('change',()=>{localStorage.setItem('nexa_admin_theme',$('admin-theme').value);applyAppearance();});
  $('admin-density').addEventListener('change',()=>{localStorage.setItem('nexa_admin_density',$('admin-density').value);applyAppearance();});
  $('refresh-analytics')?.addEventListener('click',loadAnalyticsReports);
   $('apply-analytics-filters')?.addEventListener('click',loadAnalyticsReports);
   $('export-analytics')?.addEventListener('click',exportAnalyticsCsv);
   $('setup-form').addEventListener('submit',bootstrapAdmin);
  $('toggle-setup').addEventListener('click',()=>{$('setup-form').hidden=!$('setup-form').hidden;$('setup-success').hidden=true;$('setup-error').hidden=true;});
  $('cancel-setup').addEventListener('click',()=>{$('setup-form').hidden=true;});
  $('logout-button').addEventListener('click',()=>signOut());
  const accountTrigger=$('admin-account-trigger');
  const accountMenu=$('admin-account-menu');
  const navGroups=['catalog','vendors','orders','payment','support','growth'].map(name=>({name,toggle:$(name+'-nav-toggle'),menu:$(name+'-nav-menu'),root:$(name+'-nav-group')}));
  function closeNavGroup(group) { group.menu.hidden=true; group.toggle.setAttribute('aria-expanded','false'); group.toggle.classList.remove('is-active'); }
  function closeAllNavGroups(except=null) { navGroups.forEach(group=>{if(group!==except)closeNavGroup(group);}); }
  function closeAccountMenu() {
    accountMenu.hidden=true;
    accountTrigger.setAttribute('aria-expanded','false');
  }
  navGroups.forEach(group=>group.toggle.addEventListener('click',()=>{
    const opening=group.menu.hidden;
    closeAllNavGroups(group);
    group.menu.hidden=!opening;
    group.toggle.setAttribute('aria-expanded',String(opening));
    group.toggle.classList.toggle('is-active',opening);
  }));
  accountTrigger.addEventListener('click',()=>{
    const opening=accountMenu.hidden;
    accountMenu.hidden=!opening;
    accountTrigger.setAttribute('aria-expanded',String(opening));
  });
  $('account-menu-signout').addEventListener('click',()=>{closeAccountMenu();signOut();});
  document.addEventListener('click',event=>{
    if(!event.target.closest('.topbar-user-wrap'))closeAccountMenu();
    if(!event.target.closest('.nav-group'))closeAllNavGroups();
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!accountMenu.hidden){closeAccountMenu();accountTrigger.focus();}
    const openGroup=navGroups.find(group=>!group.menu.hidden); if(event.key==='Escape'&&openGroup){closeNavGroup(openGroup);openGroup.toggle.focus();}
  });
  document.querySelectorAll('[data-page]').forEach(button=>button.addEventListener('click',()=>{
    if(button.closest('#admin-account-menu'))closeAccountMenu();
    if(button.closest('.nav-submenu'))closeAllNavGroups();
    navigate(button.dataset.page);
    
  }));
  $('product-create-form').addEventListener('submit',createAdminProduct);
  $('category-form')?.addEventListener('submit',saveCategory);
  $('cancel-category-edit')?.addEventListener('click',resetCategoryForm);
  $('refresh-categories')?.addEventListener('click',loadCategories);
  $('category-list')?.addEventListener('click',categoryAction);
  $('product-list').addEventListener('submit',saveAdminProduct);
  $('product-status').addEventListener('change',()=>{productPage=1;loadProducts();});
  $('product-search').addEventListener('input',()=>{productPage=1;loadProducts();});
  $('refresh-products').addEventListener('click',loadProducts);
  $('product-prev').addEventListener('click',()=>{if(productPage>1){productPage--;loadProducts();}});
  $('product-next').addEventListener('click',()=>{if(productPage<productPages){productPage++;loadProducts();}});
  $('product-list').addEventListener('click',event=>{const button=event.target.closest('[data-product-action]');if(button)productAction(button.dataset.id,button.dataset.productAction);});
  $('review-status').addEventListener('change',()=>{reviewPage=1;loadReviews();});
  $('review-search').addEventListener('input',()=>{clearTimeout(reviewSearchTimer);reviewSearchTimer=setTimeout(()=>{reviewPage=1;loadReviews();},350);});
  $('refresh-reviews').addEventListener('click',loadReviews);
  $('review-prev').addEventListener('click',()=>{if(reviewPage>1){reviewPage--;loadReviews();}});
  $('review-next').addEventListener('click',()=>{if(reviewPage<reviewPages){reviewPage++;loadReviews();}});
  $('review-list').addEventListener('click',event=>{const button=event.target.closest('[data-review-action]');if(button)moderateReview(button.dataset.id,button.dataset.reviewAction);});
  $('product-question-status').addEventListener('change',()=>{productQuestionPage=1;loadAdminProductQuestions();});
  $('product-question-search').addEventListener('input',()=>{clearTimeout(productQuestionSearchTimer);productQuestionSearchTimer=setTimeout(()=>{productQuestionPage=1;loadAdminProductQuestions();},350);});
  $('refresh-product-questions').addEventListener('click',loadAdminProductQuestions);
  $('product-question-prev').addEventListener('click',()=>{if(productQuestionPage>1){productQuestionPage--;loadAdminProductQuestions();}});
  $('product-question-next').addEventListener('click',()=>{if(productQuestionPage<productQuestionPages){productQuestionPage++;loadAdminProductQuestions();}});
  $('product-question-list').addEventListener('click',event=>{const button=event.target.closest('[data-product-question-action]');if(button)moderateProductQuestion(button.dataset.id,button.dataset.productQuestionAction);});
  $('customer-status').addEventListener('change',()=>{customerPage=1;loadCustomers();});
  $('customer-role').addEventListener('change',()=>{customerPage=1;loadCustomers();});
  $('customer-search').addEventListener('input',()=>{customerPage=1;loadCustomers();});
  $('refresh-customers').addEventListener('click',loadCustomers);
  $('customer-prev').addEventListener('click',()=>{if(customerPage>1){customerPage--;loadCustomers();}});
  $('customer-next').addEventListener('click',()=>{if(customerPage<customerPages){customerPage++;loadCustomers();}});
  $('customer-list').addEventListener('click',event=>{const deletion=event.target.closest('[data-account-delete]');if(deletion){deleteAdminAccount(deletion.dataset.accountDelete,deletion.dataset.accountEmail,deletion);return;}const button=event.target.closest('[data-customer-action]');if(button)customerAction(button.dataset.id,button.dataset.customerAction);const reset=event.target.closest('[data-customer-reset]');if(reset)sendCustomerPasswordReset(reset.dataset.customerReset,reset);});
  $('customer-list').addEventListener('submit',saveCustomerProfile);
  $('vendor-status').addEventListener('change',()=>{vendorPage=1;loadVendors();});
  $('vendor-search').addEventListener('input',()=>{
    clearTimeout(vendorSearchTimer);
    vendorSearchTimer=setTimeout(()=>{vendorPage=1;loadVendors();},350);
  });
  $('refresh-vendors').addEventListener('click',loadVendors);
  $('refresh-business-verifications').addEventListener('click',loadBusinessVerifications);


  $('business-verification-status').addEventListener('change',()=>{businessVerificationPage=1;loadBusinessVerifications();});
  $('business-verification-prev').addEventListener('click',()=>{if(businessVerificationPage>1){businessVerificationPage--;loadBusinessVerifications();}});
  $('business-verification-next').addEventListener('click',()=>{if(businessVerificationPage<businessVerificationPages){businessVerificationPage++;loadBusinessVerifications();}});
  $('business-verification-list').addEventListener('submit',saveBusinessReview);
  $('vendor-prev').addEventListener('click',()=>{if(vendorPage>1){vendorPage--;loadVendors();}});
  $('vendor-next').addEventListener('click',()=>{if(vendorPage<vendorPages){vendorPage++;loadVendors();}});
  $('support-status').addEventListener('change',()=>{supportPage=1;loadSupport();});
  $('support-search').addEventListener('input',()=>{supportPage=1;loadSupport();});
  $('refresh-support').addEventListener('click',loadSupport);
  $('support-prev').addEventListener('click',()=>{if(supportPage>1){supportPage--;loadSupport();}});
  $('support-next').addEventListener('click',()=>{if(supportPage<supportPages){supportPage++;loadSupport();}});
  $('support-list').addEventListener('click',event=>{const button=event.target.closest('[data-support-action]');if(button)sendSupportReply(button.dataset.id);});
  $('newsletter-status').addEventListener('change',()=>{newsletterPage=1;loadNewsletter();});
  $('newsletter-search').addEventListener('input',()=>{clearTimeout(newsletterSearchTimer);newsletterSearchTimer=setTimeout(()=>{newsletterPage=1;loadNewsletter();},350);});
  $('refresh-newsletter').addEventListener('click',loadNewsletter);
  $('newsletter-prev').addEventListener('click',()=>{if(newsletterPage>1){newsletterPage--;loadNewsletter();}});
  $('newsletter-next').addEventListener('click',()=>{if(newsletterPage<newsletterPages){newsletterPage++;loadNewsletter();}});
  $('newsletter-list').addEventListener('click',event=>{const button=event.target.closest('[data-newsletter-action]');if(button)updateNewsletter(button.dataset.id,button.dataset.newsletterAction);});
  $('export-newsletter').addEventListener('click',exportNewsletter);
  $('order-status').addEventListener('change',()=>{orderPage=1;loadOrders();});
  $('order-payment-status').addEventListener('change',()=>{orderPage=1;loadOrders();});
  $('order-from-date').addEventListener('change',()=>{orderPage=1;loadOrders();});
  $('order-to-date').addEventListener('change',()=>{orderPage=1;loadOrders();});
  $('order-search').addEventListener('input',()=>{
    clearTimeout(orderSearchTimer);
    orderSearchTimer=setTimeout(()=>{orderPage=1;loadOrders();},350);
  });
  $('refresh-orders').addEventListener('click',loadOrders);
  $('launch-readiness-checks').addEventListener('click',event=>{const button=event.target.closest('[data-readiness-page]');if(button)navigate(button.dataset.readinessPage);});
  $('refresh-launch-readiness').addEventListener('click',loadLaunchReadiness);
  $('refresh-inventory-reconciliation').addEventListener('click',()=>{inventoryReconciliationPage=1;loadInventoryReconciliation();});
  $('inventory-reconciliation-prev').addEventListener('click',()=>{if(inventoryReconciliationPage>1){inventoryReconciliationPage--;loadInventoryReconciliation();}});
  $('inventory-reconciliation-next').addEventListener('click',()=>{if(inventoryReconciliationPage<inventoryReconciliationPages){inventoryReconciliationPage++;loadInventoryReconciliation();}});
  $('order-prev').addEventListener('click',()=>{if(orderPage>1){orderPage--;loadOrders();}});
  $('order-next').addEventListener('click',()=>{if(orderPage<orderPages){orderPage++;loadOrders();}});
  $('dispute-status').addEventListener('change',()=>{disputePage=1;loadDisputes();});
  $('dispute-search').addEventListener('input',()=>{clearTimeout(disputeSearchTimer);disputeSearchTimer=setTimeout(()=>{disputePage=1;loadDisputes();},250);});
  $('refresh-disputes').addEventListener('click',loadDisputes);
  $('refresh-returns')?.addEventListener('click',loadAdminReturns);
  $('refresh-fulfilment')?.addEventListener('click',loadAdminFulfilment);
  $('fulfilment-list')?.addEventListener('click',event=>{
    const book=event.target.closest('[data-carrier-book]');
    const track=event.target.closest('[data-carrier-track]');
    if(book){navigate('carrier-settings');$('sendbox-booking-order-id').value=book.dataset.carrierBook;showMessage('Vendor order selected. Complete the shipment details before booking.');}
    if(track){navigate('carrier-settings');$('sendbox-tracking-order-id').value=track.dataset.carrierTrack;$('sendbox-tracking-form').requestSubmit();}
  });
  $('refresh-carrier-status')?.addEventListener('click',()=>{loadSendboxCarrierSettings();loadShipbubbleCarrierSettings();});
  $('generate-shipbubble-webhook-secret')?.addEventListener('click',generateShipbubbleWebhookSecret);
  $('copy-shipbubble-webhook-url')?.addEventListener('click',async()=>{
    const text=$('shipbubble-webhook-url')?.textContent||'';
    const url=text.split(': ').slice(1).join(': ');
    if(!url){showMessage('Generate a webhook URL first.',true);return;}
    try{await navigator.clipboard.writeText(url);showMessage('Shipbubble webhook URL copied.');}
    catch{showMessage('Clipboard access was blocked. Select and copy the callback URL displayed above.',true);}
  });
  $('shipbubble-address-form')?.addEventListener('submit',submitShipbubbleAddress);
  $('shipbubble-quote-form')?.addEventListener('submit',submitShipbubbleQuote);
  $('shipbubble-booking-form')?.addEventListener('submit',submitShipbubbleBooking);
  $('shipbubble-tracking-form')?.addEventListener('submit',refreshShipbubbleTracking);
  $('generate-sendbox-webhook-secret')?.addEventListener('click',generateSendboxWebhookSecret);
  $('sendbox-quote-form')?.addEventListener('submit',submitSendboxQuote);
  $('sendbox-booking-form')?.addEventListener('submit',submitSendboxBooking);
  $('sendbox-tracking-form')?.addEventListener('submit',refreshSendboxTracking);
  $('fulfilment-status')?.addEventListener('change',loadAdminFulfilment);
  $('fulfilment-limit')?.addEventListener('change',loadAdminFulfilment);

  $('return-status')?.addEventListener('change',loadAdminReturns);
  $('return-request-list')?.addEventListener('submit',event=>{const form=event.target.closest('[data-return-update]');if(form){event.preventDefault();updateAdminReturn(form);}});

  $('dispute-prev').addEventListener('click',()=>{if(disputePage>1){disputePage--;loadDisputes();}});
  $('dispute-next').addEventListener('click',()=>{if(disputePage<disputePages){disputePage++;loadDisputes();}});
  $('dispute-list').addEventListener('submit',event=>{const form=event.target.closest('[data-dispute-update]');if(form){event.preventDefault();updateDisputeCase(form);}});
  $('order-list').addEventListener('submit',event=>{
    const createForm=event.target.closest('[data-order-case-create]');
    const updateForm=event.target.closest('[data-order-case-update]');
    if(createForm){event.preventDefault();createOrderOperationalCase(createForm);}
    else if(updateForm){event.preventDefault();updateOrderOperationalCase(updateForm);}
  });
  $('vendor-list').addEventListener('click',event=>{const deletion=event.target.closest('[data-vendor-account-delete]');if(deletion){deleteAdminAccount(deletion.dataset.vendorAccountDelete,deletion.dataset.accountEmail,deletion);return;}const button=event.target.closest('[data-action]');if(button)vendorAction(button.dataset.id,button.dataset.action);});
  $('vendor-list').addEventListener('submit',saveVendorProfile);
  $('menu-button').addEventListener('click',()=>$('sidebar').classList.toggle('open'));
  restoreSession();
})();
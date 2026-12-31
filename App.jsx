import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight, Search, ShoppingBag, Menu, X, UserRound, Heart, Package,
  Truck, ShieldCheck, Smartphone, Zap, Gamepad2, Tv, CreditCard, Store,
  Plus, Minus, ChevronRight, Star, LayoutDashboard, LogOut, CircleUserRound,
  CheckCircle2, AlertCircle, UploadCloud, Sparkles
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from './supabase';

const demoProducts = [
  { id: 'p1', name: 'Wireless Bluetooth Headphones', price: 18500, category: 'Electronics', image: '🎧', shop: 'Nova Gadgets', rating: '4.8', status: 'approved' },
  { id: 'p2', name: 'Smart Watch Series', price: 27500, category: 'Electronics', image: '⌚', shop: 'Nova Gadgets', rating: '4.7', status: 'approved' },
  { id: 'p3', name: 'Everyday Backpack', price: 14200, category: 'Fashion', image: '🎒', shop: 'Urban Finds', rating: '4.9', status: 'approved' },
  { id: 'p4', name: 'Portable Mini Speaker', price: 22000, category: 'Electronics', image: '🔊', shop: 'SoundSpace', rating: '4.6', status: 'approved' },
  { id: 'p5', name: 'Classic Trainers', price: 32000, category: 'Fashion', image: '👟', shop: 'Urban Finds', rating: '4.8', status: 'approved' },
  { id: 'p6', name: 'Desk Study Lamp', price: 9800, category: 'Home', image: '💡', shop: 'HomeNest', rating: '4.5', status: 'approved' },
  { id: 'p7', name: 'Skincare Gift Set', price: 16000, category: 'Beauty', image: '🧴', shop: 'Glow Corner', rating: '4.9', status: 'approved' },
  { id: 'p8', name: 'Insulated Water Bottle', price: 7500, category: 'Home', image: '🥤', shop: 'HomeNest', rating: '4.6', status: 'approved' }
];
const categories = [
  { name: 'Electronics', icon: Smartphone, color: 'lavender' },
  { name: 'Fashion', icon: ShoppingBag, color: 'peach' },
  { name: 'Home', icon: Store, color: 'mint' },
  { name: 'Beauty', icon: Sparkles, color: 'pink' }
];
const digitalServices = [
  { name: 'Airtime', detail: 'MTN · Airtel · Glo · 9mobile', icon: Smartphone, color: 'mint' },
  { name: 'Data plans', detail: 'Browse available data bundles', icon: Zap, color: 'peach' },
  { name: 'Recharge PINs', detail: 'Electronic recharge vouchers', icon: CreditCard, color: 'lavender' },
  { name: 'Electricity', detail: 'Supported electricity providers', icon: Zap, color: 'yellow' },
  { name: 'TV subscriptions', detail: 'Supported TV packages', icon: Tv, color: 'pink' },
  { name: 'Gaming & gift cards', detail: 'Available authorised products', icon: Gamepad2, color: 'mint' }
];
const money = value => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(Number(value || 0));

function App() {
  const [page, setPage] = useState('home');
  const [products, setProducts] = useState(demoProducts);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [shop, setShop] = useState(null);
  const [shopName, setShopName] = useState('');
  const [productForm, setProductForm] = useState({ name: '', price: '', description: '', image_url: '' });

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    supabase.from('products').select('id,name,price,description,image_url,shop_id,status').eq('status', 'approved').then(({ data, error }) => {
      if (!error && data?.length) setProducts(data.map(p => ({ ...p, image: p.image_url ? null : '🛍️', category: 'Marketplace', shop: 'NESTSHIP seller' })));
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const filteredProducts = useMemo(() => products.filter(p => {
    const matchesText = `${p.name} ${p.category || ''} ${p.shop || ''}`.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filter === 'All' || p.category === filter;
    return matchesText && matchesCategory;
  }), [products, search, filter]);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

  function notify(message) { setNotice(message); window.setTimeout(() => setNotice(''), 4200); }
  function navigate(next) { setPage(next); setMobileMenu(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function addToCart(product) {
    setCart(old => {
      const found = old.find(i => i.id === product.id);
      return found ? old.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i) : [...old, { ...product, quantity: 1 }];
    });
    notify(`${product.name} added to your cart`);
  }
  function changeQuantity(id, delta) { setCart(old => old.map(i => i.id === id ? { ...i, quantity: i.quantity + delta } : i).filter(i => i.quantity > 0)); }

  async function submitAuth(event) {
    event.preventDefault();
    if (!supabase) return notify('Connect Supabase first using the setup instructions in README.md.');
    setBusy(true);
    const fd = new FormData(event.currentTarget);
    const email = fd.get('email'); const password = fd.get('password');
    const result = authMode === 'signup'
      ? await supabase.auth.signUp({ email, password, options: { data: { full_name: fd.get('name') || '' } } })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) return notify(result.error.message);
    if (authMode === 'signup') notify('Account created. Check your email if confirmation is enabled.');
    else { setUser(result.data.user); notify('Welcome back!'); navigate('account'); }
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    setUser(null); setShop(null); navigate('home'); notify('You have signed out.');
  }

  async function createShop(event) {
    event.preventDefault();
    if (!supabase || !user) return notify('Sign in with your Supabase account first.');
    setBusy(true);
    const { data, error } = await supabase.from('shops').insert({ owner_id: user.id, shop_name: shopName, status: 'pending' }).select().single();
    setBusy(false);
    if (error) return notify(error.message);
    setShop(data); notify('Shop application submitted for review.');
  }

  async function addSellerProduct(event) {
    event.preventDefault();
    if (!supabase || !shop) return notify('Create your shop first.');
    setBusy(true);
    const { error } = await supabase.from('products').insert({ shop_id: shop.id, name: productForm.name, price: Number(productForm.price), description: productForm.description, image_url: productForm.image_url || null, status: 'pending' });
    setBusy(false);
    if (error) return notify(error.message);
    setProductForm({ name: '', price: '', description: '', image_url: '' });
    notify('Product submitted. It will appear publicly after approval.');
  }

  const Header = () => <header className="site-header"><div className="header-inner">
    <button className="brand" onClick={() => navigate('home')} aria-label="NESTSHIP home"><span className="brand-mark">N</span><span>NEST<span className="brand-accent">SHIP</span><small>SHOP SMART. SHIP EASY.</small></span></button>
    <nav className={`main-nav ${mobileMenu ? 'open' : ''}`}>
      <button onClick={() => navigate('home')}>Home</button><button onClick={() => navigate('marketplace')}>Marketplace</button><button onClick={() => navigate('services')}>Digital services</button><button onClick={() => navigate('seller')}>Become a seller</button>
    </nav>
    <div className="header-actions"><button className="icon-btn hide-small" onClick={() => navigate('cart')} aria-label="Cart"><ShoppingBag size={19}/><b className="count-badge">{cartCount}</b></button><button className="login-btn" onClick={() => navigate(user ? 'account' : 'auth')}>{user ? <CircleUserRound size={17}/> : <UserRound size={17}/>}<span>{user ? 'Account' : 'Sign in'}</span></button><button className="icon-btn menu-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu ? <X/> : <Menu/>}</button></div>
  </div></header>;

  const Footer = () => <footer className="footer"><div className="footer-grid"><div><button className="brand footer-brand" onClick={() => navigate('home')}><span className="brand-mark">N</span><span>NEST<span className="brand-accent">SHIP</span><small>SHOP SMART. SHIP EASY.</small></span></button><p>Your marketplace for everyday finds and convenient digital services.</p></div><div><b>Explore</b><button onClick={() => navigate('marketplace')}>Marketplace</button><button onClick={() => navigate('services')}>Digital services</button></div><div><b>Sell on NESTSHIP</b><button onClick={() => navigate('seller')}>Open a shop</button><button onClick={() => notify('Seller support will be added in a later release.')}>Seller support</button></div><div><b>Help</b><button onClick={() => notify('Help centre is coming soon.')}>Help centre</button><button onClick={() => notify('Contact support will be added soon.')}>Contact us</button></div></div><div className="footer-bottom"><span>© 2026 NESTSHIP. All rights reserved.</span><span>Built for Nigeria 🇳🇬</span></div></footer>;

  const ProductCard = ({ product }) => <article className="product-card"><button className="heart-btn" aria-label="Save product" onClick={() => notify('Sign in to save products to your wishlist.')}><Heart size={17}/></button><button className="product-image" onClick={() => notify(`${product.name} — product details page is being prepared.`)}>{product.image_url ? <img src={product.image_url} alt={product.name}/> : <span>{product.image || '🛍️'}</span>}</button><div className="product-info"><span className="product-category">{product.category || 'Marketplace'}</span><h3>{product.name}</h3><div className="product-rating"><Star size={13} fill="currentColor"/> {product.rating || 'New'} <span>· {product.shop || 'NESTSHIP seller'}</span></div><div className="product-buy"><strong>{money(product.price)}</strong><button onClick={() => addToCart(product)} aria-label="Add to cart"><Plus size={17}/></button></div></div></article>;

  const Home = () => <><section className="hero"><div className="hero-copy"><span className="eyebrow"><Sparkles size={14}/> YOUR EVERYDAY MARKETPLACE</span><h1>Good finds.<br/><em>Easy living.</em></h1><p>Discover products you love and get everyday digital services in one simple place.</p><div className="hero-buttons"><button className="primary-btn" onClick={() => navigate('marketplace')}>Explore marketplace <ArrowRight size={17}/></button><button className="text-btn" onClick={() => navigate('seller')}>Start selling <ChevronRight size={16}/></button></div><div className="trust-row"><span><ShieldCheck size={15}/> Secure shopping</span><span><Truck size={15}/> Delivery tracking</span></div></div><div className="hero-art"><div className="hero-circle"></div><div className="floating-card card-one"><span>🛍️</span><div><b>Fresh finds</b><small>New things to love</small></div></div><div className="hero-bag">🛒</div><div className="floating-card card-two"><span className="tiny-check"><CheckCircle2 size={17}/></span><div><b>Shopping made easy</b><small>All in one place</small></div></div><div className="hero-spark spark-a">✦</div><div className="hero-spark spark-b">✧</div></div></section>
    <section className="benefit-strip"><div><ShieldCheck/><span><b>Shop with confidence</b><small>Clear product information</small></span></div><div><Truck/><span><b>Track your delivery</b><small>Order updates in one place</small></span></div><div><CreditCard/><span><b>Convenient checkout</b><small>Secure payment integration planned</small></span></div></section>
    <section className="section"><div className="section-heading"><div><span className="eyebrow">BROWSE BY INTEREST</span><h2>Explore categories</h2></div><button className="view-link" onClick={() => { setFilter('All'); navigate('marketplace'); }}>View all <ArrowRight size={16}/></button></div><div className="category-grid">{categories.map(c => { const Icon = c.icon; return <button className="category-tile" key={c.name} onClick={() => { setFilter(c.name); navigate('marketplace'); }}><span className={`category-icon ${c.color}`}><Icon size={24}/></span><b>{c.name}</b><small>Explore products</small><ArrowRight className="category-arrow" size={17}/></button>; })}</div></section>
    <section className="section product-section"><div className="section-heading"><div><span className="eyebrow">HANDPICKED FOR YOU</span><h2>Popular right now</h2><p className="muted">A few customer favourites to get you started.</p></div><button className="view-link" onClick={() => navigate('marketplace')}>Shop all <ArrowRight size={16}/></button></div><div className="product-grid">{products.slice(0,4).map(p => <ProductCard key={p.id} product={p}/>)}</div></section>
    <section className="service-banner"><div><span className="eyebrow">MORE THAN SHOPPING</span><h2>Your digital essentials,<br/>all in one place.</h2><p>Explore airtime, data, bills and selected gaming or gift-card products as provider integrations become available.</p><button className="white-btn" onClick={() => navigate('services')}>Explore digital services <ArrowRight size={16}/></button></div><div className="service-emoji-grid"><span>📱</span><span>⚡</span><span>🎮</span><span>📺</span></div></section>
    <section className="seller-cta"><div className="seller-graphic">🏪</div><div><span className="eyebrow">GROW WITH NESTSHIP</span><h2>Have something to sell?</h2><p>Set up your shop, add your products and reach more customers.</p></div><button className="primary-btn" onClick={() => navigate('seller')}>Become a seller <ArrowRight size={17}/></button></section></>;

  const Marketplace = () => <section className="page-wrap"><div className="page-title"><span className="eyebrow">THE NESTSHIP MARKETPLACE</span><h1>Find your next favourite.</h1><p>Browse products from independent sellers.</p></div><div className="market-tools"><label className="search-box"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products, categories or shops..."/></label><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option>{categories.map(c => <option key={c.name}>{c.name}</option>)}</select></div><div className="product-grid marketplace-grid">{filteredProducts.map(p => <ProductCard key={p.id} product={p}/>)}</div>{filteredProducts.length === 0 && <div className="empty-state"><ShoppingBag size={35}/><h3>No products found</h3><p>Try another search or category.</p><button className="primary-btn" onClick={() => {setSearch('');setFilter('All');}}>Clear filters</button></div>}</section>;

  const Services = () => <section className="page-wrap"><div className="page-title"><span className="eyebrow">NESTSHIP DIGITAL</span><h1>Everyday services, simplified.</h1><p>Choose a service to see what will be available on NESTSHIP.</p></div><div className="services-grid">{digitalServices.map(s => { const Icon = s.icon; return <button className="service-card" key={s.name} onClick={() => notify(`${s.name} ordering will be enabled after an authorised provider is connected.`)}><span className={`category-icon ${s.color}`}><Icon size={25}/></span><h3>{s.name}</h3><p>{s.detail}</p><span className="coming-soon">Provider connection pending <ChevronRight size={14}/></span></button>; })}</div><div className="notice-box"><AlertCircle size={19}/><p><b>Availability note:</b> Digital services are not live yet. Products, prices and successful fulfilment will only be shown after approved suppliers are connected and tested.</p></div></section>;

  const Auth = () => <section className="auth-page"><div className="auth-art"><span className="eyebrow">WELCOME TO NESTSHIP</span><h1>Shopping starts<br/>with a little <em>spark.</em></h1><p>Create an account to keep track of your orders and discover new finds.</p><div className="auth-art-icon">🛍️</div></div><div className="auth-panel"><div className="auth-card"><span className="eyebrow">YOUR NESTSHIP ACCOUNT</span><h2>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p>{authMode === 'login' ? 'Sign in to continue shopping.' : 'Join the marketplace in a few simple steps.'}</p><form onSubmit={submitAuth}>{authMode === 'signup' && <label>Full name<input name="name" required placeholder="Your full name"/></label>}<label>Email address<input name="email" type="email" required placeholder="you@example.com"/></label><label>Password<input name="password" type="password" required minLength="6" placeholder="At least 6 characters"/></label><button className="primary-btn full-btn" disabled={busy}>{busy ? 'Please wait...' : authMode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={17}/></button></form><div className="auth-switch">{authMode === 'login' ? "New to NESTSHIP?" : 'Already have an account?'} <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}>{authMode === 'login' ? 'Create account' : 'Sign in'}</button></div>{!isSupabaseConfigured && <div className="inline-warning"><AlertCircle size={16}/> Supabase is not connected yet. Add your project URL and publishable key to the environment file.</div>}</div></div></section>;

  const Cart = () => <section className="page-wrap"><div className="page-title"><span className="eyebrow">YOUR BAG</span><h1>Shopping cart</h1><p>Review your items before checkout.</p></div>{cart.length === 0 ? <div className="empty-state"><ShoppingBag size={40}/><h3>Your cart is waiting</h3><p>Explore the marketplace and add something you love.</p><button className="primary-btn" onClick={() => navigate('marketplace')}>Explore marketplace <ArrowRight size={16}/></button></div> : <div className="cart-layout"><div className="cart-items">{cart.map(item => <div className="cart-row" key={item.id}><div className="cart-product-image">{item.image_url ? <img src={item.image_url} alt=""/> : item.image || '🛍️'}</div><div className="cart-product-info"><b>{item.name}</b><small>{item.shop || 'NESTSHIP seller'}</small><strong>{money(item.price)}</strong></div><div className="quantity-control"><button onClick={() => changeQuantity(item.id,-1)}><Minus size={14}/></button><span>{item.quantity}</span><button onClick={() => changeQuantity(item.id,1)}><Plus size={14}/></button></div><button className="remove-btn" onClick={() => setCart(old => old.filter(i => i.id !== item.id))}>Remove</button></div>)}</div><aside className="summary-card"><h3>Order summary</h3><div><span>Subtotal</span><b>{money(cartTotal)}</b></div><div><span>Delivery</span><span>Calculated later</span></div><hr/><div className="summary-total"><span>Total</span><b>{money(cartTotal)}</b></div><button className="primary-btn full-btn" onClick={() => notify('Checkout is a preview only. Secure backend, delivery charges and approved payment integration must be completed before taking payments.')}>Continue to checkout <ArrowRight size={16}/></button><small className="muted">No payment will be taken in this prototype.</small></aside></div>}</section>;

  const Seller = () => <section className="page-wrap"><div className="page-title"><span className="eyebrow">SELL ON NESTSHIP</span><h1>Build your shop with us.</h1><p>Apply to open a storefront and manage your products.</p></div>{!user ? <div className="seller-login-card"><span className="seller-big-icon"><Store size={34}/></span><h2>Start with your account</h2><p>Sign in or create a NESTSHIP account before applying for a shop.</p><button className="primary-btn" onClick={() => {setAuthMode('signup');navigate('auth');}}>Create seller account <ArrowRight size={16}/></button></div> : <div className="seller-workspace">{!shop ? <form className="form-card" onSubmit={createShop}><h2>Apply for your shop</h2><p>Your shop will be reviewed before it can start selling.</p><label>Shop name<input value={shopName} onChange={e => setShopName(e.target.value)} required placeholder="e.g. Tunde's Tech Store"/></label><button className="primary-btn" disabled={busy}>{busy ? 'Submitting...' : 'Submit shop application'} <ArrowRight size={16}/></button></form> : <div className="seller-columns"><div className="form-card"><span className="status-pill">{shop.status || 'pending'} review</span><h2>{shop.shop_name}</h2><p>Your shop application has been saved. Add products for review below.</p><form onSubmit={addSellerProduct}><label>Product name<input value={productForm.name} onChange={e => setProductForm({...productForm,name:e.target.value})} required/></label><label>Price (₦)<input type="number" min="1" value={productForm.price} onChange={e => setProductForm({...productForm,price:e.target.value})} required/></label><label>Description<textarea value={productForm.description} onChange={e => setProductForm({...productForm,description:e.target.value})}/></label><label>Image URL (optional)<input value={productForm.image_url} onChange={e => setProductForm({...productForm,image_url:e.target.value})} placeholder="https://..."/></label><button className="primary-btn" disabled={busy}><Plus size={17}/> Submit product</button></form></div><div className="seller-side-card"><Package size={28}/><h3>Seller checklist</h3><p>Use clear product names, accurate prices and images you have permission to use. Your listings remain pending until approved.</p></div></div>}</div>}</section>;

  const Account = () => <section className="page-wrap"><div className="page-title"><span className="eyebrow">MY NESTSHIP</span><h1>Your account</h1><p>Welcome{user?.user_metadata?.full_name ? `, ${user.user_metadata.full_name}` : ''}.</p></div><div className="account-grid"><div className="account-card"><CircleUserRound size={26}/><h3>Account details</h3><p>{user?.email}</p></div><button className="account-card" onClick={() => navigate('seller')}><Store size={26}/><h3>Seller centre</h3><p>Apply for a shop and manage listings.</p></button><div className="account-card"><Package size={26}/><h3>My orders</h3><p>Order history will appear here after checkout is connected.</p></div></div><button className="outline-btn signout-btn" onClick={signOut}><LogOut size={16}/> Sign out</button></section>;

  const Admin = () => <section className="page-wrap"><div className="page-title"><span className="eyebrow">OPERATIONS</span><h1>Admin workspace</h1><p>This is a design scaffold, not an active admin console.</p></div><div className="notice-box"><ShieldCheck size={20}/><p>Admin access must be assigned securely by a trusted adult project owner using server-controlled roles. Do not make admin status editable from the public website. Approval queues, seller moderation, commissions and payout management will be connected after the backend security rules are reviewed.</p></div></section>;

  return <><Header/>{page === 'home' && <Home/>}{page === 'marketplace' && <Marketplace/>}{page === 'services' && <Services/>}{page === 'auth' && <Auth/>}{page === 'cart' && <Cart/>}{page === 'seller' && <Seller/>}{page === 'account' && <Account/>}{page === 'admin' && <Admin/>}<Footer/>{notice && <div className="toast"><CheckCircle2 size={18}/>{notice}<button onClick={() => setNotice('')}><X size={15}/></button></div>}<button className="floating-cart" onClick={() => navigate('cart')} aria-label="Open cart"><ShoppingBag size={20}/><b>{cartCount}</b></button></>;
}

export default App;

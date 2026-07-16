import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BrandMark from '../components/common/BrandMark';
import { restaurantImages } from '../constants/images';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  
  const [username, setUsername] = useState('rabia');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [mode, setMode] = useState('landing'); // 'landing', 'login', 'register', 'apply'

  useEffect(() => {
    // URL'den başlangıç durumunu kontrol et
    const hash = window.location.hash.replace('#', '');
    if (['login', 'register', 'apply'].includes(hash)) {
      setMode(hash);
    } else {
      setMode('landing');
    }

    const handlePopState = (e) => {
      if (e.state && e.state.mode) {
        setMode(e.state.mode);
      } else {
        const currentHash = window.location.hash.replace('#', '');
        if (['login', 'register', 'apply'].includes(currentHash)) {
          setMode(currentHash);
        } else {
          setMode('landing');
        }
      }
    };
    
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  const navigateTo = (newMode) => {
    setMode(newMode);
    window.history.pushState({ mode: newMode }, '', newMode === 'landing' ? '/' : `#${newMode}`);
    window.scrollTo(0,0);
  };
  
  // Register states (For System Registration)
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regPhoneNumber, setRegPhoneNumber] = useState('');
  const [regBranchCode, setRegBranchCode] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');

  // Apply states (For Franchise Application)
  const [applyFirstName, setApplyFirstName] = useState('');
  const [applyLastName, setApplyLastName] = useState('');
  const [applyEmail, setApplyEmail] = useState('');
  const [applyPhone, setApplyPhone] = useState('');
  const [applyCity, setApplyCity] = useState('');
  const [applyLoading, setApplyLoading] = useState(false);
  const [applySuccess, setApplySuccess] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setErrorMessage(err.message || 'Giriş başarısız.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegLoading(true);
    setRegError('');
    setRegSuccess('');

    try {
      await register({
        username: regUsername,
        email: regEmail,
        password: regPassword,
        firstName: regFirstName,
        lastName: regLastName,
        phoneNumber: regPhoneNumber,
        branchCode: regBranchCode,
      });

      setRegSuccess('Kayıt başarılı! Sisteme giriş yapılıyor...');

      setRegUsername('');
      setRegEmail('');
      setRegPassword('');
      setRegFirstName('');
      setRegLastName('');
      setRegPhoneNumber('');
      setRegBranchCode('');

      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      setRegError(err.message || 'Kayıt işlemi başarısız.');
    } finally {
      setRegLoading(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setApplyLoading(true);
    setApplySuccess('');
    
    // Simulate API call for franchise application
    setTimeout(() => {
      setApplyLoading(false);
      setApplySuccess('Başvurunuz başarıyla alınmıştır. Yetkililerimiz değerlendirme sonrası sizinle iletişime geçecektir.');
      
      setApplyFirstName('');
      setApplyLastName('');
      setApplyEmail('');
      setApplyPhone('');
      setApplyCity('');

      setTimeout(() => {
        navigateTo('landing');
      }, 4000);
    }, 1500);
  };

  if (mode === 'landing') {
    return (
      <main className="bg-neutral-50 text-neutral-900 font-sans selection:bg-brand-500 selection:text-white overflow-x-hidden">
        {/* Header */}
        <header className="absolute top-0 left-0 w-full z-50 p-6 flex justify-between items-center max-w-[1400px] mx-auto right-0">
          <div onClick={() => navigateTo('landing')} className="flex items-center gap-4 bg-white/90 backdrop-blur-md px-6 py-3 rounded-2xl shadow-sm cursor-pointer hover:bg-white transition-colors">
            <BrandMark compact={false} />
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative min-h-[90vh] flex items-center justify-center pt-32 pb-20 overflow-hidden">
          <img
            src={restaurantImages.hero}
            alt="Tatlı sunumu"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-neutral-950/70" />
          
          <div className="relative z-10 text-center px-6 max-w-4xl mx-auto mt-10">
            <p className="mb-4 text-sm font-black uppercase tracking-[0.3em] text-brand-400">
              Türkiye'nin En Tatlı Bayilik Ağı
            </p>
            <h1 className="text-5xl font-display font-black leading-[1.1] sm:text-7xl text-white mb-8">
              Beylerbeyi Profiterol B2B Portalına Hoş Geldiniz.
            </h1>
            <p className="text-xl leading-relaxed text-neutral-300 font-medium mb-12 max-w-2xl mx-auto">
              Siparişlerinizi kolayca yönetin, stoklarınızı takip edin ve işinizi büyütmeye odaklanın.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button onClick={() => navigateTo('login')} className="h-14 px-8 w-full sm:w-auto rounded-xl bg-brand-600 text-lg font-bold text-white shadow-glow transition-all hover:scale-105 active:scale-95">
                Sisteme Giriş Yap
              </button>
              <button onClick={() => navigateTo('apply')} className="h-14 px-8 w-full sm:w-auto rounded-xl bg-white/10 backdrop-blur-md text-lg font-bold text-white ring-1 ring-white/30 transition-all hover:bg-white/20 hover:scale-105 active:scale-95">
                Bayilik Başvurusu
              </button>
            </div>
          </div>
        </section>

        {/* Hakkımızda / Hikayemiz Bölümü */}
        <section className="py-24 lg:py-32 bg-white relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-32 -mr-32 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl pointer-events-none"></div>
          <div className="max-w-[1400px] mx-auto px-6 md:px-12 relative z-10">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="order-2 lg:order-1 relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-brand-100 to-transparent opacity-50 blur-2xl rounded-full"></div>
                <img 
                  src="https://images.deliveryhero.io/image/fd-tr/tr-logos/cx9kk-logo.jpg?width=1000" 
                  alt="Beylerbeyi Üretim" 
                  className="relative rounded-3xl shadow-2xl object-cover aspect-square w-full max-w-lg mx-auto ring-1 ring-neutral-200/50"
                />
                <div className="absolute -bottom-8 -right-8 glass p-6 rounded-3xl shadow-soft max-w-xs animate-[bounce_5s_infinite] bg-white/90 backdrop-blur-md">
                  <p className="text-3xl mb-2">🧑‍🍳</p>
                  <p className="font-bold text-neutral-900">1995'ten beri</p>
                  <p className="text-sm text-neutral-600 mt-1">9 m²'den Dünyaya yayılan lezzet serüveni.</p>
                </div>
              </div>
              
              <div className="order-1 lg:order-2 space-y-8">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.25em] text-brand-500 mb-3">Tarihçemiz & Kalite</p>
                  <h2 className="text-4xl lg:text-5xl font-display font-black text-neutral-900 tracking-tight leading-tight">
                    Küçük bir dükkandan, <span className="text-brand-600">uluslararası</span> bir markaya.
                  </h2>
                </div>
                
                <div className="space-y-6 text-lg text-neutral-600 leading-relaxed font-medium">
                  <p>
                    <strong>Beylerbeyi Profiterol</strong>, 1995 yılında <strong>Ahmet Gökırmak</strong> tarafından İstanbul'da 9 metrekarelik küçük bir dükkanda kuruldu. Çobanlık ve dondurma toptancılığı gibi zorlu işlerden gelen Gökırmak’ın markası, kısa sürede semtin vazgeçilmez bir parçası haline geldi.
                  </p>
                  <p>
                    <strong>1995 - İlk Dükkan:</strong> Hafta sonları 200 kilograma kadar profiterol satacak kadar büyük bir ilgiyle karşılaşan ilk dükkanımız, bugünkü başarı öykümüzün temellerini attı.
                  </p>
                  <p>
                    <strong>Genişleme ve Franchise:</strong> Lezzetimizin çok beğenilmesiyle birlikte 14-15 yıllık süreçte yeni şubeler açıldı ve franchise sistemiyle markamız hızla büyümeye başladı. Tüm Türkiye'ye yayılan bu başarı, sınırları aşarak <strong>Birleşik Arap Emirlikleri ve Suudi Arabistan</strong> gibi ülkelerde fabrikalar açacak seviyeye ulaştı.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-6 pt-6 border-t border-neutral-100">
                  <div>
                    <h4 className="text-3xl font-display font-black text-neutral-900">100%</h4>
                    <p className="text-sm font-bold text-neutral-500 mt-1">Doğal Malzeme</p>
                  </div>
                  <div>
                    <h4 className="text-3xl font-display font-black text-neutral-900">Global</h4>
                    <p className="text-sm font-bold text-neutral-500 mt-1">Uluslararası Üretim</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bayi Avantajları / Neden Biz? */}
        <section className="py-24 lg:py-32 bg-neutral-900 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.15)_0,transparent_100%)]"></div>
          
          <div className="max-w-[1400px] mx-auto px-6 md:px-12 relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-20">
              <p className="text-sm font-black uppercase tracking-[0.25em] text-brand-400 mb-3">B2B Çözümler</p>
              <h2 className="text-4xl lg:text-5xl font-display font-black tracking-tight leading-tight mb-6">
                Neden Beylerbeyi Bayisi Olmalısınız?
              </h2>
              <p className="text-lg text-neutral-400 font-medium">
                Gelişmiş sipariş otomasyonumuz ve güçlü lojistik ağımızla işinizi büyütmeye odaklanın. Gerisini biz hallederiz.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="glass-dark p-8 rounded-3xl shadow-2xl hover:-translate-y-2 transition-transform duration-300">
                <div className="w-14 h-14 bg-brand-500/20 text-brand-400 rounded-2xl flex items-center justify-center text-3xl mb-6 ring-1 ring-brand-500/30">
                  📱
                </div>
                <h3 className="text-xl font-black mb-3">Dijital Sipariş Yönetimi</h3>
                <p className="text-neutral-400 leading-relaxed font-medium">
                  Telefon veya mesaj trafiğine girmeden, 7/24 dilediğiniz an tek tıkla koli siparişi verin. Stok ve hesap bakiyenizi anlık takip edin.
                </p>
              </div>

              <div className="glass-dark p-8 rounded-3xl shadow-2xl hover:-translate-y-2 transition-transform duration-300">
                <div className="w-14 h-14 bg-brand-500/20 text-brand-400 rounded-2xl flex items-center justify-center text-3xl mb-6 ring-1 ring-brand-500/30">
                  🚚
                </div>
                <h3 className="text-xl font-black mb-3">Soğuk Zincir Lojistik</h3>
                <p className="text-neutral-400 leading-relaxed font-medium">
                  Siparişleriniz üretimden çıktığı an özel soğuk hava depolarına sahip araçlarımızla şubenize güvenle ve tazelikle teslim edilir.
                </p>
              </div>

              <div className="glass-dark p-8 rounded-3xl shadow-2xl hover:-translate-y-2 transition-transform duration-300">
                <div className="w-14 h-14 bg-brand-500/20 text-brand-400 rounded-2xl flex items-center justify-center text-3xl mb-6 ring-1 ring-brand-500/30">
                  ⭐
                </div>
                <h3 className="text-xl font-black mb-3">Yüksek Kar Marjı</h3>
                <p className="text-neutral-400 leading-relaxed font-medium">
                  Güçlü marka bilinirliği ve rekabetçi toptan fiyatlarımız sayesinde yüksek kazanç oranlarıyla işletmenizi büyütün.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* İstatistikler */}
        <section className="py-20 bg-brand-600 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
          <div className="max-w-[1400px] mx-auto px-6 md:px-12 relative z-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-white/20">
              <div>
                <p className="text-5xl font-display font-black mb-2">40+</p>
                <p className="text-brand-100 font-bold uppercase tracking-wider text-sm">Aktif Bayi</p>
              </div>
              <div>
                <p className="text-5xl font-display font-black mb-2">15k</p>
                <p className="text-brand-100 font-bold uppercase tracking-wider text-sm">Aylık Koli</p>
              </div>
              <div>
                <p className="text-5xl font-display font-black mb-2">10+</p>
                <p className="text-brand-100 font-bold uppercase tracking-wider text-sm">Araçlık Filo</p>
              </div>
              <div>
                <p className="text-5xl font-display font-black mb-2">%100</p>
                <p className="text-brand-100 font-bold uppercase tracking-wider text-sm">Müşteri Memnuniyeti</p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-neutral-950 text-neutral-400 py-16 border-t border-neutral-900">
          <div className="max-w-[1400px] mx-auto px-6 md:px-12 grid md:grid-cols-4 gap-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center text-white font-display font-black text-xl">BP</div>
                <span className="text-2xl font-display font-black text-white">Beylerbeyi<span className="text-brand-600">.</span></span>
              </div>
              <p className="font-medium max-w-sm mb-6 leading-relaxed">
                Türkiye'nin önde gelen tatlı üreticisi ve toptan tedarikçisi. Kaliteden ödün vermeden üretiyor, güvenle teslim ediyoruz.
              </p>
            </div>
            
            <div>
              <h4 className="text-white font-black mb-6 uppercase tracking-wider text-sm">İletişim</h4>
              <ul className="space-y-4 font-medium">
                <li>📞 444 0 000</li>
                <li>✉️ info@beylerbeyi.com</li>
                <li>📍 Kadıköy, İstanbul</li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-black mb-6 uppercase tracking-wider text-sm">Kurumsal</h4>
              <ul className="space-y-4 font-medium">
                <li><a href="#" className="hover:text-white transition-colors">Hakkımızda</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Bayilik Başvurusu</a></li>
                <li><a href="#" className="hover:text-white transition-colors">KVKK & Aydınlatma Metni</a></li>
              </ul>
            </div>
          </div>
          
          <div className="max-w-[1400px] mx-auto px-6 md:px-12 mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-sm font-medium">
            <p>© 2026 Beylerbeyi Profiterol. Tüm hakları saklıdır.</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-white transition-colors">B2B Panel Altyapısı</a>
            </div>
          </div>
        </footer>
      </main>
    );
  }

  return (
    <main className="bg-neutral-50 text-neutral-900 font-sans selection:bg-brand-500 selection:text-white overflow-x-hidden min-h-screen">
      {/* Auth Screen (Login / Register / Apply) */}
      <section className="grid min-h-screen lg:grid-cols-2">
        {/* Sol Branding Bölümü */}
        <div className="relative hidden flex-col justify-end p-12 text-white lg:flex overflow-hidden">
          <img
            src={restaurantImages.hero}
            alt="Tatlı sunumu"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[20s] hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-900/50 to-transparent" />
          <div className="relative z-10 max-w-xl glass-dark p-8 rounded-3xl shadow-2xl backdrop-blur-md">
            <div onClick={() => navigateTo('landing')} className="mb-6 inline-flex rounded-2xl bg-white/10 p-4 text-white shadow-glass backdrop-blur-xl ring-1 ring-white/20 cursor-pointer hover:bg-white/20 transition-colors">
              <BrandMark />
            </div>
            <p className="mb-2 text-xs font-black uppercase tracking-[0.3em] text-brand-400">
              Beylerbeyi Profiterol
            </p>

            <h1 className="text-4xl font-display font-black leading-[1.1] sm:text-5xl text-white">
              Tatlı siparişlerini hızlı, temiz ve düzenli yönet.
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-neutral-300 font-medium">
              Ürünleri keşfet, sepete ekle, siparişi onayla ve satış raporlarını tek ekranda takip et.
            </p>
          </div>
        </div>

        {/* Sağ Form Bölümü */}
        <div className="flex flex-col items-center justify-center px-6 py-20 sm:px-12 bg-neutral-50 relative min-h-screen">
          <div className="absolute top-6 left-6 sm:top-10 sm:left-10 z-20">
            <button onClick={() => navigateTo('landing')} className="flex items-center gap-2 text-sm font-bold text-neutral-500 hover:text-neutral-900 transition-colors px-4 py-2 rounded-xl hover:bg-neutral-200/50">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Ana Sayfaya Dön
            </button>
          </div>
          <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.05)_0,transparent_100%)]"></div>
          
          {mode === 'login' && (
            <form
              onSubmit={handleLoginSubmit}
              className="w-full max-w-[440px] rounded-3xl border border-white/40 bg-white/70 backdrop-blur-xl p-8 sm:p-10 shadow-soft relative z-10"
            >
              <div className="mb-8 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 mb-6 shadow-glow">
                  <span className="text-3xl">👋</span>
                </div>
                <h2 className="text-3xl font-display font-black text-neutral-900 tracking-tight">
                  Tekrar Hoş Geldiniz
                </h2>
                <p className="mt-2 text-sm font-medium text-neutral-500">Müşteri ve yönetim paneline giriş yapın</p>
              </div>

              <label className="mb-5 block">
                <span className="mb-2 block text-sm font-bold text-neutral-700">
                  Kullanıcı Adı veya E-posta
                </span>
                <input
                  type="text"
                  name="username"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-14 w-full rounded-xl border border-neutral-200 bg-white px-4 text-base text-neutral-900 outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-50 shadow-sm"
                  placeholder="Kullanıcı adınız..."
                />
              </label>

              <label className="mb-6 block">
                <span className="mb-2 block text-sm font-bold text-neutral-700">
                  Şifre
                </span>
                <input
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-14 w-full rounded-xl border border-neutral-200 bg-white px-4 text-base text-neutral-900 outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-50 shadow-sm"
                  placeholder="••••••••"
                />
              </label>

              {errorMessage && (
                <div className="mb-6 rounded-xl bg-red-50 p-4 border border-red-100 flex items-start gap-3">
                  <span className="text-red-500 mt-0.5">⚠️</span>
                  <p className="text-sm font-semibold text-red-700 leading-snug">
                    {errorMessage}
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="h-14 w-full rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 text-base font-bold text-white shadow-glow transition-all hover:scale-[1.02] hover:shadow-lg active:scale-95 disabled:pointer-events-none disabled:opacity-50"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="h-5 w-5 animate-spin text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path></svg>
                    Giriş Yapılıyor...
                  </span>
                ) : 'Giriş Yap'}
              </button>

              <p className="mt-8 text-center text-sm font-medium text-neutral-600">
                Sistemde hesabınız yok mu?{' '}
                <button
                  type="button"
                  onClick={() => {
                    navigateTo('register');
                    setRegError('');
                    setRegSuccess('');
                  }}
                  className="font-bold text-brand-600 hover:text-brand-700 hover:underline transition-colors"
                >
                  Kayıt Olun
                </button>
              </p>
            </form>
          )}

          {mode === 'register' && (
            <form
              onSubmit={handleRegister}
              className="w-full max-w-[480px] rounded-3xl border border-white/40 bg-white/70 backdrop-blur-xl p-8 sm:p-10 shadow-soft relative z-10"
            >
              <div className="mb-8 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 mb-6 shadow-glow">
                  <span className="text-3xl">🔑</span>
                </div>
                <h2 className="text-3xl font-display font-black text-neutral-900 tracking-tight">
                  Sistem Kaydı
                </h2>
                <p className="mt-2 text-sm font-medium text-neutral-500">Sisteme girmek için bilgilerinizi ve şube kodunuzu girin</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-neutral-700">Ad</span>
                  <input
                    type="text"
                    required
                    value={regFirstName}
                    onChange={(e) => setRegFirstName(e.target.value)}
                    className="h-14 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-neutral-700">Soyad</span>
                  <input
                    type="text"
                    required
                    value={regLastName}
                    onChange={(e) => setRegLastName(e.target.value)}
                    className="h-14 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                  />
                </label>
              </div>

              <label className="mb-4 block">
                <span className="mb-2 block text-sm font-bold text-neutral-700">Kullanıcı Adı</span>
                <input
                  type="text"
                  required
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  className="h-14 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                />
              </label>

              <label className="mb-4 block">
                <span className="mb-2 block text-sm font-bold text-neutral-700">E-posta</span>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="h-14 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                />
              </label>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-neutral-700">Telefon</span>
                  <input
                    type="tel"
                    required
                    value={regPhoneNumber}
                    onChange={(e) => setRegPhoneNumber(e.target.value)}
                    className="h-14 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-neutral-700">Şube Kodu</span>
                  <input
                    type="text"
                    required
                    value={regBranchCode}
                    onChange={(e) => setRegBranchCode(e.target.value)}
                    className="h-14 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                    placeholder="Örn: B001"
                  />
                </label>
              </div>

              <label className="mb-5 block">
                <span className="mb-2 block text-sm font-bold text-neutral-700">Şifre</span>
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="h-14 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                />
              </label>

              {regError && (
                <div className="mb-6 rounded-xl bg-red-50 p-4 border border-red-100 flex items-start gap-3">
                  <span className="text-red-500 mt-0.5">⚠️</span>
                  <p className="text-sm font-semibold text-red-700 leading-snug">{regError}</p>
                </div>
              )}

              {regSuccess && (
                <div className="mb-6 rounded-xl bg-green-50 p-4 border border-green-100 flex items-start gap-3">
                  <span className="text-green-500 mt-0.5">✅</span>
                  <p className="text-sm font-semibold text-green-700 leading-snug">{regSuccess}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={regLoading}
                className="h-14 w-full rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 text-base font-bold text-white shadow-glow transition-all hover:scale-[1.02] hover:shadow-lg active:scale-95 disabled:pointer-events-none disabled:opacity-50"
              >
                {regLoading ? 'Hesap Oluşturuluyor...' : 'Sisteme Kayıt Ol'}
              </button>

              <p className="mt-8 text-center text-sm font-medium text-neutral-600">
                Zaten hesabınız var mı?{' '}
                <button
                  type="button"
                  onClick={() => navigateTo('login')}
                  className="font-bold text-brand-600 hover:text-brand-700 hover:underline transition-colors"
                >
                  Giriş Yapın
                </button>
              </p>
            </form>
          )}

          {mode === 'apply' && (
            <form
              onSubmit={handleApply}
              className="w-full max-w-[480px] rounded-3xl border border-white/40 bg-white/70 backdrop-blur-xl p-8 sm:p-10 shadow-soft relative z-10"
            >
              <div className="mb-8 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 mb-6 shadow-glow">
                  <span className="text-3xl">✨</span>
                </div>
                <h2 className="text-3xl font-display font-black text-neutral-900 tracking-tight">
                  Bayilik Başvurusu
                </h2>
                <p className="mt-2 text-sm font-medium text-neutral-500">Ailemize katılmak için ilk adımı atın</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-neutral-700">Ad</span>
                  <input
                    type="text"
                    required
                    value={applyFirstName}
                    onChange={(e) => setApplyFirstName(e.target.value)}
                    className="h-14 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-neutral-700">Soyad</span>
                  <input
                    type="text"
                    required
                    value={applyLastName}
                    onChange={(e) => setApplyLastName(e.target.value)}
                    className="h-14 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                  />
                </label>
              </div>

              <label className="mb-4 block">
                <span className="mb-2 block text-sm font-bold text-neutral-700">E-posta</span>
                <input
                  type="email"
                  required
                  value={applyEmail}
                  onChange={(e) => setApplyEmail(e.target.value)}
                  className="h-14 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                />
              </label>

              <label className="mb-4 block">
                <span className="mb-2 block text-sm font-bold text-neutral-700">Telefon Numarası</span>
                <input
                  type="tel"
                  required
                  value={applyPhone}
                  onChange={(e) => setApplyPhone(e.target.value)}
                  className="h-14 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                />
              </label>

              <label className="mb-8 block">
                <span className="mb-2 block text-sm font-bold text-neutral-700">Talep Edilen Şehir/Bölge</span>
                <input
                  type="text"
                  required
                  value={applyCity}
                  onChange={(e) => setApplyCity(e.target.value)}
                  className="h-14 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                  placeholder="Örn: İstanbul / Kadıköy"
                />
              </label>

              {applySuccess && (
                <div className="mb-6 rounded-xl bg-brand-50 p-4 border border-brand-100 flex items-start gap-3">
                  <span className="text-brand-500 mt-0.5">✅</span>
                  <p className="text-sm font-semibold text-brand-700 leading-snug">{applySuccess}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={applyLoading}
                className="h-14 w-full rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 text-base font-bold text-white shadow-glow transition-all hover:scale-[1.02] hover:shadow-lg active:scale-95 disabled:pointer-events-none disabled:opacity-50"
              >
                {applyLoading ? 'Başvurunuz İletiliyor...' : 'Başvurumu Gönder'}
              </button>

              <p className="mt-8 text-center text-sm font-medium text-neutral-600">
                Zaten bayimiz misiniz?{' '}
                <button
                  type="button"
                  onClick={() => navigateTo('login')}
                  className="font-bold text-brand-600 hover:text-brand-700 hover:underline transition-colors"
                >
                  Sisteme Giriş Yapın
                </button>
              </p>
            </form>
          )}

        </div>
      </section>
    </main>
  );
}

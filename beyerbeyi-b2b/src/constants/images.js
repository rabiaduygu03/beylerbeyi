export const restaurantImages = {
  hero: '/images/hero.png',
  listing: '/images/hero.png',
  logo: 'https://images.deliveryhero.io/image/fd-tr/tr-logos/cx9kk-logo.jpg?width=240&height=240',
  fallbackProduct: '/images/profiterol.png',
};

export const productImageByName = {
  'Klasik Profiterol (500 gr.)': '/images/profiterol.png',
  'Klasik Profiterol (750 gr.)': '/images/profiterol.png',
  'Klasik Profiterol (1 kg.)': '/images/profiterol.png',
  'Antep Fıstıklı Profiterol': '/images/profiterol.png',
  'Klasik Çikolatalı Ekler': '/images/ekler.png',
  'Karamelli Trileçe': '/images/trilece.png',
  'Güveçte Fırın Sütlaç': '/images/sutlac.png',
  'Bask Cheesecake': '/images/cheesecake.png',
  'Sizdirmaz Profiterol Kabi': '/images/packaging.png',
  'Beylerbeyi Baskili Tasima Poseti': '/images/packaging.png',
  'Karton Dis Paket Kutusu': '/images/packaging.png',
  'Kagit Kasik ve Pecete Seti': '/images/packaging.png',
  'Soguk Zincir Tasima Cantasi': '/images/packaging.png',
  'Beylerbeyi Urun Etiketi': '/images/packaging.png',
};

export const placeholderImageByCategory = {
  Profiterol: '/images/profiterol.png',
  'Sutlu Tatli': '/images/sutlac.png',
  'Bayi Malzemesi': '/images/packaging.png',
};

export const getProductCardImage = (product) => {
  const img = product.imageUrl || product.ImageUrl;
  if (img) {
    if (img.startsWith('/')) {
      const apiBase = import.meta.env.VITE_API_URL
        ? import.meta.env.VITE_API_URL.replace('/api', '')
        : 'http://localhost:5136';
      return `${apiBase}${img}`;
    }
    return img;
  }

  const mapped = productImageByName[product.name];
  if (mapped) return mapped;

  const byCat = placeholderImageByCategory[product.category];
  if (byCat) return byCat;

  return restaurantImages.listing || restaurantImages.fallbackProduct;
};

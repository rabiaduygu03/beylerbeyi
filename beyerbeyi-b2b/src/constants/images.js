export const restaurantImages = {
  hero: 'https://images.deliveryhero.io/image/fd-tr/LH/qgfy-hero.jpg?width=900&height=675&quality=75',
  listing:
    'https://images.deliveryhero.io/image/fd-tr/LH/qgfy-listing.jpg?width=900&height=675&quality=75',
  logo: 'https://images.deliveryhero.io/image/fd-tr/tr-logos/cx9kk-logo.jpg?width=240&height=240',
  fallbackProduct: '/src/assets/product-fallback.jpg',
};

export const productImageByName = {
  'Klasik Profiterol (500 gr.)':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000344445.jpg',
  'Klasik Profiterol (750 gr.)':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000344445.jpg',
  'Klasik Profiterol (1 kg.)':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000344445.jpg',
  'Antep Fıstıklı Profiterol':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000542312.jpg',
  'Klasik Çikolatalı Ekler':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000344450.jpg',
  'Karamelli Trileçe':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000298814.jpg',
  'Güveçte Fırın Sütlaç':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000155662.jpg',
  'Bask Cheesecake':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000612445.jpg',
  'Sizdirmaz Profiterol Kabi':
    'https://cdn.dsmcdn.com/ty414/product/media/images/20220430/16/100147634/464871032/1/1_org_zoom.jpg',
  'Beylerbeyi Baskili Tasima Poseti':
    'https://ideacdn.net/idea/cw/86/myassets/products/847/beyaz-kraft-kagit-canta-1.jpg',
  'Karton Dis Paket Kutusu':
    'https://www.ambalajcim.com.tr/Resimler/Urunler/40X30X30-KARTON-KOLI-164_1.jpg',
  'Kagit Kasik ve Pecete Seti':
    'https://cdn.dsmcdn.com/ty511/product/media/images/20220818/14/161821035/545731835/1/1_org_zoom.jpg',
  'Soguk Zincir Tasima Cantasi':
    'https://cdn.dsmcdn.com/ty814/product/media/images/20230405/11/319597787/901030050/1/1_org_zoom.jpg',
  'Beylerbeyi Urun Etiketi':
    'https://www.odakbarkod.com/wp-content/uploads/2019/04/Bask%C4%B1l%C4%B1-Karton-Etiket.jpg',
};

export const placeholderImageByCategory = {
  Profiterol:
    'https://images.deliveryhero.io/image/fd-tr/Products/1000344445.jpg',
  'Sutlu Tatli':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000612445.jpg',
  'Bayi Malzemesi':
    'https://cdn.pixabay.com/photo/2017/08/13/18/43/box-2638166_1280.png',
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

# Beylerbeyi Profiterol - B2B & API Sistemi

Bu proje, **Beylerbeyi Profiterol** operasyonları için geliştirilmiş B2B (Business-to-Business) yönetim paneli ve arka planda çalışan güçlü bir API mimarisini barındıran tam yığın (full-stack) bir uygulamadır. Nexsol Technology staj ve proje geliştirme süreçleri kapsamında oluşturulmaktadır.

## 📂 Proje Yapısı

Repo, hem frontend hem de backend projelerini aynı çatı altında barındırmaktadır:

- **`BeylerbeyiAPI/`**: C# ve .NET Core kullanılarak geliştirilmiş Web API projesi. Veritabanı işlemleri, iş mantığı (business logic) ve endpoint yönetimini içerir.
- **`beylerbeyi-b2b/`**: JavaScript tabanlı ön yüz (frontend) projesi. Kullanıcı arayüzü ve B2B panel ekranlarını barındırır.
- **`package.json` & `node_modules/`**: JavaScript bağımlılıklarının ve paketlerinin yönetildiği dizin.
- **`TODO.md`**: Projede tamamlanması planlanan geliştirmelerin ve görevlerin listesi.

## 🚀 Kullanılan Teknolojiler

### Backend
* **C# & .NET Core Web API**: Uygulamanın temel servis altyapısı.
* **SQL Server (T-SQL)**: Güvenilir ve ilişkisel veritabanı yönetimi.
* **Docker**: Uygulama bileşenlerinin konteynerizasyonu ve izolasyonu.

### Frontend
* **JavaScript / Node.js**: Ön yüz geliştirme süreçleri ve paket yönetimi.
* **HTML5 & CSS3**: Sayfa yapısı ve stil bileşenleri.

## 🛠 Kurulum ve Çalıştırma

Projeyi lokal bilgisayarınızda çalıştırmak için aşağıdaki adımları takip edebilirsiniz:

### 1. Backend (BeylerbeyiAPI)
```bash
# API dizinine geçiş yapın
cd BeylerbeyiAPI

# Paketleri geri yükleyin
dotnet restore

# Projeyi derleyin ve çalıştırın
dotnet build
dotnet run

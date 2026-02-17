const express = require('express');
const { exec } = require('child_process');
const cors = require('cors');
const app = express();
const port = 3000;

app.use(express.static('.'));
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

app.post('/api/getVideo', (req, res) => {
    const videoUrl = req.body.url;

    // 1. Basit Validasyon: Link gerçekten var mı ve Instagram linki mi?
    if (!videoUrl) {
        return res.status(400).json({ success: false, error: 'Link girmedin kanka!' });
    }
    
    // Basit bir regex ile instagram linki kontrolü (opsiyonel ama iyi olur)
    if (!videoUrl.includes('instagram.com')) {
         return res.status(400).json({ success: false, error: 'Bu bir Instagram linkine benzemiyor.' });
    }

    console.log(`İstek geldi: ${videoUrl}`);

    // 2. yt-dlp Komutu
    // -g: URL'i getir
    // -f b: En iyi kaliteyi seç
    // --no-warnings: Gereksiz uyarıları gizle
    const command = `yt-dlp -g -f b --no-warnings "${videoUrl}"`;

    exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error(`Hata oluştu: ${error.message}`);
            // Kullanıcıya genel bir hata mesajı dönelim
            return res.status(500).json({ 
                success: false, 
                error: 'Video bulunamadı. Gizli profil olabilir veya link bozuk.' 
            });
        }

        // stdout içinde link var mı diye bakalım
        const downloadLink = stdout.trim();

        if (!downloadLink) {
            return res.status(500).json({ success: false, error: 'Link çıkarılamadı.' });
        }

        console.log('Video linki başarıyla bulundu!');
        
        // 3. Başarılı Cevap
        res.json({
            success: true,
            downloadUrl: downloadLink
        });
    });
});

app.listen(port, () => {
    console.log(`--------------------------------------------------`);
    console.log(`🚀 INSTA İNDİR Sunucusu Hazır!`);
    console.log(`📡 Adres: http://localhost:${port}`);
    console.log(`--------------------------------------------------`);
});
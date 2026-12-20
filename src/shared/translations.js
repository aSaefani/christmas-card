(() => {
  'use strict';
  // Indonesian source → English, Japanese, simplified Chinese, Korean.
  const translations = {
    'Lihat sebagai penerima ↗': [
      'Preview as recipient ↗',
      '受け取る人の画面を見る ↗',
      '预览收信人画面 ↗',
      '받는 사람 화면 보기 ↗',
    ],
    'Simpan surat (PNG)': [
      'Save letter (PNG)',
      '手紙を保存 (PNG)',
      '保存信件 (PNG)',
      '편지 저장 (PNG)',
    ],
    'Buka pratinjau dari tautan di bawah.': [
      'Use the link below to open the preview.',
      '下のリンクから確認できます。',
      '请打开下方链接预览。',
      '아래 링크로 미리 보세요.',
    ],
    'Ketiga hadiah sudah terbuka. Satu pelukan lagi untukmu.': [
      'All three gifts are open. Here’s one more hug for you.',
      '全部開けたね。最後にもう一度、ぎゅっと。',
      '礼物都拆完啦，再送你一个拥抱。',
      '선물을 다 열었네요. 마지막으로 한 번 더 안아 줄게요.',
    ],
    'Musik & kertas surat': ['Music & stationery', '音楽と便せん', '音乐和信纸', '음악과 편지지'],
    Musik: ['Music', '音楽', '音乐', '음악'],
    Kertas: ['Paper', '便せん', '信纸', '편지지'],
    'Sesuai tema': ['Match theme', 'テーマに合わせる', '跟随主题', '테마에 맞춤'],
    'Gading bergaris': ['Lined ivory', 'アイボリーの罫線入り', '象牙色横纹', '아이보리 줄무늬'],
    'Biru lembut': ['Soft blue', '淡いブルー', '浅蓝色', '연한 하늘색'],
    Tulisan: ['Lettering', '書体', '字体', '글꼴'],
    Klasik: ['Classic', 'クラシック', '经典', '클래식'],
    'Tulisan tangan': ['Handwriting', '手書き風', '手写体', '손글씨'],
    'Mesin tik': ['Typewriter', 'タイプライター', '打字机', '타자기'],
    Merah: ['Red', '赤', '红色', '빨강'],
    'Kotak emas': ['Gold', '金', '金色', '금색'],
    Biru: ['Blue', '青', '蓝色', '파랑'],
    'Ilustrasi merah': ['Red gift art', '赤い箱の絵', '红色插画', '빨간 상자 그림'],
    'Ilustrasi emas': ['Gold gift art', '金の箱の絵', '金色插画', '금색 상자 그림'],
    'Ilustrasi biru': ['Blue gift art', '青い箱の絵', '蓝色插画', '파란 상자 그림'],
    Bahasa: ['Language', '言語', '语言', '언어'],
    'Tema Natal': ['Christmas theme', 'クリスマスのテーマ', '圣诞主题', '크리스마스 테마'],
    Malam: ['Midnight', '夜空', '午夜', '밤하늘'],
    Emas: ['Golden', '黄金', '鎏金', '골드'],
    'Biru Salju': ['Frosted Blue', '雪空', '冰蓝', '눈꽃'],
    'Sepohon Natal dari huruf, sebentang langit bersalju, dan sepucuk surat untukmu.': [
      'An ASCII Christmas tree, a snowy sky, and a letter just for you.',
      '文字で描くツリーと雪空、あなたへの手紙。',
      '字符圣诞树、飘雪和一封给你的信。',
      '문자로 그린 트리와 눈 내리는 하늘, 당신에게 보내는 편지.',
    ],
    'Sebuah pohon dari huruf, langit bersalju, dan surat yang menunggu untuk ditemukan.': [
      'An ASCII Christmas tree, falling snow, and a letter waiting to be opened.',
      '雪の下で待つ、あなたへの手紙。',
      '雪花落下，一封信等你打开。',
      '눈 내리는 밤, 당신을 기다리는 편지.',
    ],
    'Pohon Natal ASCII berkilau, Santa, dan langit antariksa bersalju': [
      'A sparkling ASCII Christmas tree and Santa under a snowy night sky',
      'ツリーとサンタと雪空',
      '圣诞树、圣诞老人和雪夜',
      '트리와 산타, 눈 내리는 밤',
    ],
    'Tulis surat Natal': [
      'Write a card',
      'クリスマスの手紙',
      '写一封圣诞信',
      '크리스마스 편지 쓰기',
    ],
    'Bagikan lewat satu tautan.': [
      'Share it with a link.',
      'リンクひとつで届けよう。',
      '用一个链接传递心意。',
      '링크 하나로 전하세요.',
    ],
    'Tautan kartu tidak lengkap atau rusak. Minta pengirim menyalin ulang seluruh tautan.': [
      'This card link is incomplete or invalid. Ask the sender to copy the entire link again.',
      'リンクが不完全です。もう一度送ってもらってください。',
      '链接无效，请让对方重新发送完整链接。',
      '링크가 잘못되었습니다. 전체 링크를 다시 요청하세요.',
    ],
    Untuk: ['To', '宛先', '致', '받는 사람'],
    'Nama penerima': ['Recipient’s name', '相手の名前', '收信人姓名', '받는 사람 이름'],
    'Isi surat': ['Message', '本文', '正文', '편지 내용'],
    'Ide ucapan': ['Get ideas', '文例', '灵感', '예문'],
    'Contoh ucapan': ['Message ideas', 'メッセージ例', '祝福示例', '예시 문구'],
    'Pilih jenis ucapan': ['Choose a message', '種類を選択', '选择类别', '대상 선택'],
    Sahabat: ['Friend', '友だち', '朋友', '친구'],
    Keluarga: ['Family', '家族', '家人', '가족'],
    Pasangan: ['Partner', '恋人', '爱人', '연인'],
    'Rekan kerja': ['Colleague', '同僚', '同事', '동료'],
    'Jarak jauh': ['Long distance', '遠くの人', '远方的你', '멀리 있는 사람'],
    English: ['Short and sweet', '短い挨拶', '简短祝福', '짧은 인사'],
    'Pakai ucapan': ['Use this message', 'この文を使う', '使用这句', '이 문구 사용'],
    'Tambahkan di akhir surat': [
      'Add to the end of my message',
      '末尾に追加',
      '添加到信末',
      '편지 끝에 추가',
    ],
    'Natal ini, aku ingin bilang…': [
      'This Christmas, I want to say…',
      '今年のクリスマス、伝えたいのは…',
      '这个圣诞节，我想对你说…',
      '이번 크리스마스에 전하고 싶은 말은…',
    ],
    Dari: ['From', '差出人', '来自', '보내는 사람'],
    '(opsional)': ['(optional)', '（任意）', '（选填）', '(선택)'],
    'Nama atau panggilanmu': [
      'Your name or nickname',
      '名前かニックネーム',
      '你的名字或昵称',
      '이름 또는 별명',
    ],
    'Pesan di bintang': ['Star message', '星に隠す言葉', '星星里的话', '별에 숨긴 말'],
    'Pesan dalam hadiah': ['Gift messages', '箱の中の言葉', '礼物里的话', '선물 속 한마디'],
    'Tulis pesan untuk tiap kotak di bawah pohon. Kosongkan jika ingin memakai ucapan bawaan.': [
      'Write a note for each gift under the tree. Leave a box blank to keep its original message.',
      '箱ごとに書けます。空欄なら元のメッセージが届きます。',
      '每个礼盒都能写一段话，留空则使用默认祝福。',
      '상자마다 글을 남기세요. 비우면 기본 문구가 나와요.',
    ],
    'Merah · Bola salju': ['Red · Snow globe', '赤・スノードーム', '红色雪球', '빨간 스노볼'],
    'Emas · Pohon Natal': ['Gold · Christmas tree', '金・ツリー', '金色圣诞树', '금색 트리'],
    'Biru · Rudolf': ['Blue · Rudolph', '青・ルドルフ', '蓝色鲁道夫', '파란 루돌프'],
    'Bola salju': ['Snow globe', 'スノードーム', '水晶球', '스노볼'],
    'Pohon Natal': ['Christmas tree', 'ツリー', '圣诞树', '트리'],
    Rudolf: ['Rudolph', 'ルドルフ', '鲁道夫', '루돌프'],
    'Setelah membaca surat, penerima bisa mengetuk bintang tiga kali untuk melihat pesan ini.': [
      'After reading your letter, the recipient can tap the star three times to see this message.',
      '手紙を読んだ後、星を3回タップすると表示されます。',
      '读完信后，轻点星星三次就能看到。',
      '편지를 읽고 별을 세 번 누르면 보여요.',
    ],
    'Misalnya, sampai jumpa di rumah!': [
      'For example, see you at home!',
      '例：家で会おうね！',
      '比如，家里见！',
      '예시) 집에서 만나!',
    ],
    'Pratinjau surat': ['Preview', '手紙を確認', '预览信件', '편지 미리보기'],
    'Buat tautan': ['Create link', 'リンク作成', '创建链接', '링크 만들기'],
    'Siapa pun yang punya tautannya bisa membaca surat ini.': [
      'Anyone with the link can read this letter.',
      'リンクを知る人は誰でも読めます。',
      '有链接的人都能读到这封信。',
      '링크가 있는 누구나 읽을 수 있어요.',
    ],
    'Hapus draf': ['Clear draft', '下書きを消す', '清除草稿', '초안 삭제'],
    'Kembali menulis': ['Back to writing', '編集に戻る', '返回编辑', '편집으로'],
    'Putar musik': ['Play music', '音楽を再生', '播放音乐', '음악 재생'],
    'Kartu untuk': ['A card for', '宛先', '送给', '받는 사람'],
    'Salin tautan ini dan kirim ke penerima. Kalau surat diubah, buat tautan baru.': [
      'Send this link to the recipient. If you edit your letter, create a new link.',
      'リンクを送ってください。編集後は再作成してください。',
      '发送此链接，修改后请重新创建。',
      '링크를 보내세요. 수정 후에는 다시 만드세요.',
    ],
    'Tautan kartu': ['Card link', 'カードのリンク', '卡片链接', '카드 링크'],
    'Salin tautan': ['Copy link', 'コピー', '复制链接', '링크 복사'],
    Bagikan: ['Share', '共有', '分享', '공유'],
    'Buka kartu di tab baru ↗': [
      'Open card in a new tab ↗',
      '新しいタブで開く ↗',
      '在新标签页打开 ↗',
      '새 탭에서 열기 ↗',
    ],
    'Kode QR untuk dicetak': [
      'Printable QR code',
      '印刷用QRコード',
      '打印二维码',
      '인쇄용 QR 코드',
    ],
    'Simpan kode QR (PNG)': [
      'Save QR code (PNG)',
      'QRコードを保存 (PNG)',
      '保存二维码 (PNG)',
      'QR 코드 저장 (PNG)',
    ],
    '25 Desember': ['December 25', '12月25日', '12月25日', '12월 25일'],
    Untukmu: ['For you', 'あなたへ', '给你', '당신에게'],
    'Pohon Natal ASCII, hadiah, dan salju': [
      'ASCII Christmas tree, gifts, and snow',
      'ツリー、贈り物、雪',
      '圣诞树、礼物和雪',
      '트리와 선물, 눈',
    ],
    'Pohon Natal berhias lampu dan ornamen': [
      'Christmas tree with lights and ornaments',
      '飾りの光るツリー',
      '闪亮的圣诞树',
      '반짝이는 트리',
    ],
    'Tiga hadiah kecil, ketuk untuk menemukan kejutan': [
      'Tap one of the three gifts for a surprise',
      '3つの箱をタップしてね',
      '轻点三个礼盒，发现惊喜',
      '세 선물을 눌러 보세요',
    ],
    'Buka hadiah merah: sebuah pesan': [
      'Open the red gift with a message',
      '赤い箱を開ける',
      '打开红色礼盒',
      '빨간 선물 열기',
    ],
    'Buka hadiah emas: sebuah bintang': [
      'Open the gold gift with a star',
      '金の箱を開ける',
      '打开金色礼盒',
      '금색 선물 열기',
    ],
    'Buka hadiah biru: Rudolf, teman kecil': [
      'Open the blue gift with Rudolph',
      '青い箱を開ける',
      '打开蓝色礼盒',
      '파란 선물 열기',
    ],
    Rasi: ['Constellation', '星座', '星座', '별자리'],
    'Ketuk tiga kali untuk membaca pesan rahasia': [
      'Tap three times to read the hidden message',
      '3回タップして秘密を読む',
      '点三次查看悄悄话',
      '세 번 눌러 비밀 메시지 보기',
    ],
    'Aku harap kamu tahu, ada seseorang yang selalu bangga sama kamu.': [
      'I hope you know someone out there is always proud of you.',
      'いつもあなたを誇りに思っている人がいるよ。',
      '一直有人为你感到骄傲。',
      '늘 당신을 자랑스러워하는 사람이 있어요.',
    ],
    'Simpan rasi': ['Save constellation', '星座を保存', '保存星座', '별자리 저장'],
    'Kembali ke pohon': ['Back to the tree', 'ツリーに戻る', '回到圣诞树', '트리로'],
    'Buka surat Natal': ['Open Christmas letter', '手紙を開く', '打开圣诞信', '편지 열기'],
    'Buka tanpa goyangan': [
      'Open without shaking',
      '振らずに開く',
      '不摇动直接打开',
      '흔들지 않고 열기',
    ],
    'Batalkan pembukaan surat': ['Cancel opening', 'キャンセル', '取消打开', '취소'],
    'Ada yang ingin kusampaikan.': [
      'There’s something I want to tell you.',
      '伝えたいことがあるよ。',
      '有句话想对你说。',
      '하고 싶은 말이 있어요.',
    ],
    'Tutup hadiah': ['Close gift', '箱を閉じる', '关闭礼盒', '선물 닫기'],
    'Sepucuk surat Natal': [
      'A Christmas letter',
      'クリスマスの手紙',
      '一封圣诞信',
      '크리스마스 편지',
    ],
    'Tutup surat': ['Close letter', '手紙を閉じる', '关闭信件', '편지 닫기'],
    'Selamat Natal!': ['Merry Christmas!', 'メリークリスマス！', '圣诞快乐！', '메리 크리스마스!'],
    'Dengan hangat,': ['With love,', '心をこめて', '满怀祝福', '마음을 담아'],
    'Balas dengan kartu ↗': [
      'Reply with a card ↗',
      'カードで返信 ↗',
      '回赠卡片 ↗',
      '답장 쓰기 ↗',
    ],
    'Selamat Natal.': ['Merry Christmas.', 'メリークリスマス。', '圣诞快乐。', '메리 크리스마스.'],
    Sahabatku: ['My friend', '大切な友へ', '亲爱的朋友', '소중한 친구'],
    'Semoga Natalmu hangat dan penuh tawa.': [
      'Wishing you a Christmas full of warmth and laughter.',
      '笑顔あふれる温かいクリスマスを。',
      '愿你度过一个充满欢笑的温暖圣诞节。',
      '따뜻한 웃음 가득한 크리스마스 보내세요.',
    ],
    'Balas kartu': ['Reply', '返信を書く', '写回信', '답장 쓰기'],
    'Buat tautan lalu kirim sendiri.': [
      'Create a link to send back.',
      'リンクを作って送ってね。',
      '创建链接后请自行发送。',
      '링크를 만들어 직접 보내세요.',
    ],
    'Surat terlalu panjang untuk kode QR yang mudah dipindai. Salin tautannya atau persingkat surat.':
      [
        'This letter is too long for an easy-to-scan QR code. Copy the link or shorten your letter.',
        '長すぎます。リンクを使うか手紙を短くしてください。',
        '内容太长，无法生成易扫描的二维码。请复制链接或缩短信件。',
        'QR 코드가 너무 길어요. 링크를 복사하거나 편지를 줄여 주세요.',
      ],
    'Siapa pun yang memindai kode ini bisa membaca suratmu. Coba pindai sebelum dicetak.': [
      'Anyone who scans this code can read your letter. Test it before printing.',
      '誰でも読み取れます。印刷前に試してください。',
      '扫码即可阅读，请在打印前试扫。',
      '누구나 스캔할 수 있어요. 인쇄 전에 확인하세요.',
    ],
    'Kode QR belum bisa dibuat. Kamu tetap bisa menyalin tautannya.': [
      'Couldn’t create the QR code. You can still copy the link.',
      'QRコードを作れません。リンクをコピーしてください。',
      '无法生成二维码，请复制链接。',
      'QR 코드를 만들 수 없어요. 링크를 복사하세요.',
    ],
    'Kode QR tautan kartu': [
      'QR code for this card',
      'カードのQRコード',
      '卡片二维码',
      '카드 QR 코드',
    ],
    'Tulis nama penerima dulu.': [
      'Enter the recipient’s name.',
      '相手の名前を入力してください。',
      '请填写收信人姓名。',
      '받는 사람 이름을 적어 주세요.',
    ],
    'Tulis isi surat dulu.': [
      'Write a message first.',
      '本文を入力してください。',
      '请填写正文。',
      '편지 내용을 적어 주세요.',
    ],
    'Ruang tersisa tidak cukup. Persingkat dulu isi suratmu.': [
      'There’s not enough space. Shorten your message first.',
      '入りません。本文を短くしてください。',
      '空间不足，请缩短正文。',
      '공간이 부족해요. 내용을 줄여 주세요.',
    ],
    Urungkan: ['Undo', '元に戻す', '撤销', '실행 취소'],
    'Draf dihapus.': [
      'Draft cleared.',
      '下書きを削除しました。',
      '草稿已删除。',
      '초안을 삭제했어요.',
    ],
    'Draf tersimpan di tab ini.': [
      'Draft saved in this tab.',
      'このタブに保存しました。',
      '草稿已存于此标签页。',
      '이 탭에 저장했어요.',
    ],
    'Isian dikosongkan.': ['Fields cleared.', '消去しました。', '已清空。', '비웠어요.'],
    'Draf tidak tersimpan.': [
      'Draft not saved.',
      '保存できませんでした。',
      '未能保存草稿。',
      '저장하지 못했어요.',
    ],
    'Draf dipulihkan.': [
      'Draft restored.',
      '下書きを復元しました。',
      '草稿已恢复。',
      '초안을 복원했어요.',
    ],
    'Tautan lokal ini hanya bisa dibuka di perangkat ini. Gunakan situs online untuk mengirim kartu.':
      [
        'This local link works only on this device. Use the live site to send your card.',
        'この端末でのみ開けます。送るには公開サイトを使ってください。',
        '仅限本机打开，请用在线版发送。',
        '이 기기에서만 열려요. 온라인 버전으로 보내세요.',
      ],
    'Tautan panjang. Pastikan aplikasi pesan tidak memotongnya saat dikirim.': [
      'This link is long. Check that your messaging app sends the whole link.',
      '長いリンクです。全文を送ってください。',
      '链接很长，请确认发送完整。',
      '긴 링크예요. 잘리지 않게 보내세요.',
    ],
    'Kirim tautan ini ke penerima. Kalau surat diubah, buat tautan baru.': [
      'Send this link to the recipient. If you edit the letter, create a new link.',
      'リンクを送ってください。変更後は作り直してください。',
      '把链接发给对方。修改后请生成新链接。',
      '링크를 보내세요. 수정 후에는 다시 만드세요.',
    ],
    'Tautan disalin. Siap dikirim!': [
      'Link copied. Ready to send!',
      'コピーしました！',
      '已复制链接！',
      '복사했어요!',
    ],
    'Pilih Salin pada teks yang ditandai.': [
      'Choose Copy for the selected text.',
      '選択部分をコピーしてください。',
      '请复制选中的内容。',
      '선택한 내용을 복사하세요.',
    ],
    'Gunakan Salin tautan untuk mengirim kartu ini.': [
      'Use Copy link to send this card.',
      'リンクをコピーしてください。',
      '请使用复制链接。',
      '링크 복사를 이용하세요.',
    ],
    Bisukan: ['Mute', '消音', '静音', '음소거'],
    Bunyikan: ['Unmute', '音を出す', '取消静音', '소리 켜기'],
    'Suratmu tetap di sini. Buka lagi saat kamu siap.': [
      'Your letter is still here. Open it whenever you’re ready.',
      '手紙はここにあるよ。また開いてね。',
      '信还在这里，随时可以打开。',
      '편지는 여기 있어요. 다시 열어 보세요.',
    ],
    'Goyangkan HP sekali lagi untuk membuka surat.': [
      'Shake your phone again to open the letter.',
      'もう一度振って開く',
      '再摇一次打开',
      '다시 흔들어 열기',
    ],
    'Klik pohon sekali lagi untuk membuka surat.': [
      'Click the tree again to open the letter.',
      'ツリーを再クリック',
      '再点一次圣诞树',
      '트리를 다시 클릭하세요',
    ],
    'Goyangkan HP lagi untuk baca ulang.': [
      'Shake again to reread your letter.',
      'もう一度振って読む',
      '再摇一下重读',
      '다시 흔들어 읽기',
    ],
    'Ketuk pohon untuk baca ulang.': [
      'Tap the tree to read it again.',
      'ツリーをタップして再読',
      '轻点圣诞树重读',
      '트리를 눌러 다시 읽기',
    ],
    'Klik pohon lagi untuk baca ulang.': [
      'Click the tree to read it again.',
      'ツリーをクリックして再読',
      '点击圣诞树重读',
      '트리를 클릭해 다시 읽기',
    ],
    'Tidak perlu kuat setiap waktu.': [
      'You can rest a little.',
      'いつも強くなくていい。',
      '不用一直坚强。',
      '늘 강할 필요는 없어요.',
    ],
    'Kalau hari ini kamu hanya sanggup beristirahat, itu juga cukup. Besok boleh dimulai dari satu langkah kecil.':
      [
        'If resting is all you can manage today, that’s enough. Tomorrow can start with one small step.',
        '今日は休むだけで十分。明日は小さな一歩から。',
        '今天能好好休息就够了，明天再走一小步。',
        '오늘은 쉬어도 돼요. 내일 작은 한 걸음부터 시작해요.',
      ],
    'Rudolf, teman kecilmu.': [
      'Your little friend, Rudolph.',
      '小さな友だち、ルドルフ。',
      '小伙伴鲁道夫。',
      '작은 친구 루돌프.',
    ],
    'Rudolf tidak banyak bicara. Ia duduk menemanimu, dengan hidung merah yang menyala kecil.': [
      'Rudolph sits quietly beside you, his red nose glowing softly.',
      '赤い鼻を光らせて、そっと隣にいるよ。',
      '它静静陪着你，红鼻子闪着微光。',
      '빨간 코를 반짝이며 조용히 곁에 있어요.',
    ],
    'Satu cahaya untukmu.': [
      'A light just for you.',
      'あなたに灯りを。',
      '送你一束光。',
      '당신을 위한 빛.',
    ],
    'Kamu tidak perlu menemukan semua jawaban malam ini. Simpan satu harapan kecil untuk besok.': [
      'You don’t need all the answers tonight. Keep one little wish for tomorrow.',
      '今夜は答えを急がず、明日に小さな希望を。',
      '今晚不必找到所有答案，给明天留一个小愿望。',
      '오늘 다 해결하지 않아도 돼요. 내일을 위한 소원을 남겨요.',
    ],
    'Sudah dibuka': ['Already opened', '開封済み', '已打开', '열어 봄'],
    'Goyangkan HP 3 kali untuk membuka surat.': [
      'Shake your phone 3 times to open the letter.',
      'スマホを3回振ると手紙が開きます。',
      '摇动手机三次打开信件。',
      '휴대폰을 세 번 흔들어 편지를 여세요.',
    ],
    'Ketuk pohon Natal untuk membuka suratmu.': [
      'Tap the Christmas tree to open your letter.',
      'ツリーをタップして手紙を開く',
      '轻点圣诞树打开信件',
      '트리를 눌러 편지 열기',
    ],
    'Klik pohon Natal untuk membuka suratmu.': [
      'Click the Christmas tree to open your letter.',
      'ツリーをクリックして手紙を開く',
      '点击圣诞树打开信件',
      '트리를 클릭해 편지 열기',
    ],
    'Ketuk pohon untuk membuka surat.': [
      'Tap the tree to open your letter.',
      'ツリーをタップして開く',
      '轻点圣诞树打开',
      '트리를 눌러 열기',
    ],
    'Izin gerak belum diberikan. Kamu bisa buka tanpa goyangan.': [
      'Motion access is off. You can open the letter without shaking.',
      '許可がありません。振らずに開けます。',
      '未获权限，可以直接打开。',
      '권한이 없어요. 흔들지 않고 열 수 있어요.',
    ],
    'Izin sensor belum tersedia. Ketuk pohon untuk mencoba lagi.': [
      'Motion access is unavailable. Tap the tree to try again.',
      'センサーが使えません。振らずに開けます。',
      '传感器不可用，可以直接打开。',
      '센서를 사용할 수 없어요. 바로 열 수 있어요.',
    ],
    'Ketuk pohon sekali untuk mengizinkan sensor gerak.': [
      'Tap the tree to allow motion access.',
      'ツリーをタップして動作を許可',
      '轻点圣诞树允许动作感应',
      '트리를 눌러 동작 허용',
    ],
    'Gambar belum siap. Coba simpan lagi.': [
      'The image isn’t ready. Try saving again.',
      '画像の準備中です。再度お試しください。',
      '图片准备中，请稍后重试。',
      '그림 준비 중이에요. 다시 시도하세요.',
    ],
    'Gambar belum tersimpan. Coba lagi.': [
      'Couldn’t save the image. Try again.',
      '保存できません。再度お試しください。',
      '无法保存，请重试。',
      '저장하지 못했어요. 다시 시도하세요.',
    ],
    'Ketuk bintang tiga kali untuk membaca pesan.': [
      'Tap the star three times to read a message.',
      '星を3回タップしてね。',
      '轻点星星三次。',
      '별을 세 번 누르세요.',
    ],
    'Dua ketukan lagi.': ['Two more taps.', 'あと2回。', '再点两次。', '두 번 더.'],
    'Satu ketukan lagi.': ['One more tap.', 'あと1回。', '再点一次。', '한 번 더.'],
    'Tutup pesan rahasia': ['Hide the message', '秘密を閉じる', '隐藏悄悄话', '비밀 닫기'],
    ".------------------.\n|  satu pesan      |\n|  khusus untukmu  |\n|                  |\n'------------------'":
      [
        ".------------------.\n|  a message       |\n|  just for you    |\n|                  |\n'------------------'",
        'あなたへ',
        '给你',
        '당신에게',
      ],
    'Tulis kartu lain ↗': [
      'Write another card ↗',
      'もう一通書く ↗',
      '再写一封 ↗',
      '새 편지 쓰기 ↗',
    ],
    Guru: ['Teacher', '先生', '老师', '선생님'],
    Tetangga: ['Neighbor', 'ご近所', '邻居', '이웃'],
    'Nama penerima dan isi surat perlu diisi.': [
      'Add a recipient and a message.',
      '宛先と本文を入力してください。',
      '请填写收信人和正文。',
      '이름과 내용을 적어 주세요.',
    ],
    'Surat terlalu panjang untuk satu gambar. Kurangi baris kosong atau bagikan tautannya.': [
      'Too many lines for one image. Remove blank lines or share the link.',
      '行が多すぎます。空行を減らすかリンクを送ってください。',
      '行数太多，请减少空行或分享链接。',
      '줄이 너무 많아요. 빈 줄을 줄이거나 링크를 공유하세요.',
    ],
  };
  const key = 'christmas-card-language';
  const options = document.querySelectorAll('[data-language]');
  const labels = new Map(),
    descriptions = new Map();
  const originals = [];
  const languages = ['en', 'ja', 'zh', 'ko'];
  const supported = (lang) => lang === 'id' || languages.includes(lang);
  const automatic = () => {
    const lang = navigator.language.split('-')[0].toLowerCase();
    return lang === 'in' ? 'id' : supported(lang) ? lang : 'en';
  };
  let language = automatic();
  try {
    const choice = localStorage.getItem(key);
    if (supported(choice)) language = choice;
  } catch {
    /* Switching still works without storage. */
  }

  function t(source) {
    return language !== 'id' && Object.hasOwn(translations, source)
      ? translations[source][languages.indexOf(language)]
      : source;
  }
  // Capture only the original markup, before any draft, link or letter content
  // is inserted. Keep text nodes separate from nested names, icons and buttons.
  function collect(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const original = node.data;
      const source = original.trim();
      // Keep exact matches for ASCII art. Prose may wrap across lines in the HTML.
      const key = Object.hasOwn(translations, source) ? source : source.replace(/\s+/g, ' ');
      if (Object.hasOwn(translations, key)) {
        originals.push(() => {
          node.data = original.replace(source, () => t(key));
        });
      }
    }
    for (const element of root.querySelectorAll('[placeholder],[aria-label],meta[content]')) {
      if (element.hasAttribute('data-language')) continue;
      for (const attr of ['placeholder', 'aria-label', 'content']) {
        const source = element.getAttribute(attr);
        if (!source || !Object.hasOwn(translations, source)) continue;
        if (attr === 'aria-label') descriptions.set(element, source);
        else originals.push(() => element.setAttribute(attr, t(source)));
      }
    }
  }
  collect(document);
  collect(document.getElementById('stationery').content);

  function text(element, source) {
    labels.set(element, source);
    element.textContent = t(source);
  }

  function aria(element, source = descriptions.get(element)) {
    descriptions.set(element, source);
    const suffix = element.dataset.opened ? '. ' + t('Sudah dibuka') : '';
    element.setAttribute('aria-label', t(source) + suffix);
  }

  function apply(lang) {
    language = lang;
    document.documentElement.lang = lang;
    for (const button of options)
      button.setAttribute('aria-pressed', String(button.dataset.language === lang));
    for (const render of originals) render();
    labels.forEach((source, element) => text(element, source));
    descriptions.forEach((source, element) => aria(element, source));
    document.dispatchEvent(new Event('card-language'));
  }
  // A received card has its own language. Never persist it as the reader's preference.
  let fixed = false;
  window.cardLanguage = {
    t,
    text,
    aria,
    supported,
    forCard(lang) {
      fixed = true;
      if (supported(lang)) apply(lang);
    },
    forReply(lang) {
      if (supported(lang)) apply(lang);
    },
  };
  for (const button of options) {
    button.addEventListener('click', () => {
      const lang = button.dataset.language;
      if (fixed || language === lang) return;
      apply(lang);
      try {
        localStorage.setItem(key, lang);
      } catch {}
    });
  }
  window.addEventListener('storage', (event) => {
    if (!fixed && (event.key === key || event.key === null))
      apply(supported(event.newValue) ? event.newValue : automatic());
  });
  apply(language);
})();

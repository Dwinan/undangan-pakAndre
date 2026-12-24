/**
 * KONFIGURASI UNDANGAN (PUSAT DATA MUDAH DISUNTING)
 * Ganti seluruh data & path foto placeholder di bawah ini sesuai kebutuhan klien.
 */
window.INVITATION_CONFIG = {
  photos: {
    cover: 'assets/images/client/couple-cover.jpg',
    heroHeart: 'assets/images/client/couple-hero.jpg',
    desktopLeft: 'assets/images/client/desktop-left.jpg',
    bride: 'assets/images/client/bride.jpg',
    groom: 'assets/images/client/groom.jpg',
    puisi: 'assets/images/client/puisi.jpeg'
  },
  monogram: 'S & B',
  coupleShort: 'Sekar & Bima',
  eventDateSummary: 'Sabtu, 24 April 2027 · Yogyakarta',
  eventDateFull: 'Sabtu, 24 April 2027 · Pendopo Ndalem Suryoputran, Yogyakarta',
  countdownTargetISO: '2027-04-24T08:00:00+07:00',
  musicUrl: 'assets/audio/backsound.mp3',
  bride: {
    fullname: 'Sekar Ayu Larasati, S.Ars.',
    parents: 'Putri pertama dari Bpk. H. Suryo Wibowo & Ibu Hj. Ratna Dewi Puspitasari',
    igHandle: '@sekarlarasati',
    igUrl: 'https://www.instagram.com/'
  },
  groom: {
    fullname: 'Raden Bima Pradipta, S.T.',
    parents: 'Putra kedua dari Bpk. Drs. Hartono Pradipta & Ibu Endang Lestari',
    igHandle: '@bimapradipta',
    igUrl: 'https://www.instagram.com/'
  },
  events: {
    akad: {
      title: 'Akad Nikah Sekar & Bima',
      datetimeText: 'Sabtu, 24 April 2027 · 08.00 - 10.00 WIB',
      startISO: '2027-04-24T08:00:00+07:00',
      endISO: '2027-04-24T10:00:00+07:00',
      venue: 'Masjid Gedhe Kauman',
      address: 'Jl. Alun-Alun Barat, Ngupasan, Gondomanan, Yogyakarta',
      mapsUrl: 'https://maps.google.com/?q=Masjid+Gedhe+Kauman+Yogyakarta'
    },
    resepsi: {
      title: 'Resepsi Pernikahan Sekar & Bima',
      datetimeText: 'Sabtu, 24 April 2027 · 11.30 - 14.30 WIB',
      startISO: '2027-04-24T11:30:00+07:00',
      endISO: '2027-04-24T14:30:00+07:00',
      venue: 'Pendopo Ndalem Suryoputran',
      address: 'Jl. Suryoputran No. 18, Panembahan, Kraton, Yogyakarta',
      mapsUrl: 'https://maps.google.com/?q=Ndalem+Suryoputran+Yogyakarta'
    }
  },
  gallery: [
    {
      src: 'assets/images/client/gallery-1.jpg',
      fallbackSrc: 'https://images.unsplash.com/photo-1785321389494-e5b794e66063?auto=format&fit=crop&w=1400&q=85',
      alt: 'Kedua mempelai bergandengan tangan menghadap cakrawala senja keemasan',
      caption: 'Senja keemasan menandai janji perjalanan baru bersama.'
    },
    {
      src: 'assets/images/client/gallery-2.jpg',
      fallbackSrc: 'https://images.unsplash.com/photo-1769812343773-c0bdb8dec998?auto=format&fit=crop&w=1400&q=85',
      alt: 'Tata meja makan malam pernikahan dengan mawar putih dan cahaya lilin',
      caption: 'Kehangatan cahaya lilin untuk jamuan keluarga terdekat.'
    },
    {
      src: 'assets/images/client/gallery-3.jpg',
      fallbackSrc: 'https://images.unsplash.com/photo-1551468307-8c1e3c78013c?auto=format&fit=crop&w=1400&q=85',
      alt: 'Kelopak bunga gading di atas lipatan kain sutra pengantin',
      caption: 'Detail busana sutra dan rona bunga gading.'
    },
    {
      src: 'assets/images/client/gallery-4.jpg',
      fallbackSrc: 'https://images.unsplash.com/photo-1783579084823-7b7588ad3446?auto=format&fit=crop&w=1400&q=85',
      alt: 'Siluet mempelai wanita mengenakan veil panjang di dekat cahaya jendela',
      caption: 'Hening pagi sebelum prosesi akad dilangsungkan.'
    },
    {
      src: 'assets/images/client/gallery-5.jpg',
      fallbackSrc: 'https://images.unsplash.com/photo-1769540209420-f137f98194e8?auto=format&fit=crop&w=1400&q=85',
      alt: 'Pasangan berjalan beriringan di tepi pantai saat sore hangat',
      caption: 'Langkah beriringan menyusuri pesisir selatan.'
    },
    {
      src: 'assets/images/client/gallery-6.jpg',
      fallbackSrc: 'https://images.unsplash.com/photo-1791394550126-bb4fa4ad7b2e?auto=format&fit=crop&w=1400&q=85',
      alt: 'Meja resepsi panjang dengan lilin menyala dan rangkaian bunga hangat',
      caption: 'Suasana ruang jamuan malam yang tenang dan akrab.'
    }
  ],
  gifts: [
    {
      bank: 'Bank BCA',
      accountNumber: '0374 8819 20',
      accountHolder: 'a.n. Sekar Ayu Larasati (Contoh Rekening)'
    },
    {
      bank: 'Bank Mandiri',
      accountNumber: '137 0019 4820 1',
      accountHolder: 'a.n. Raden Bima Pradipta (Contoh Rekening)'
    }
  ],
  sampleWishes: [
    {
      id: 'sample-1',
      name: 'Keluarga H. Prawirodiningrat',
      attendance: 'Hadir',
      guests: 2,
      message: 'Sugeng mangayubagyo kangge Sekar lan Mas Bima. Mugi dados kulawarga ingkang sakinah, mawaddah, warahmah.',
      isSample: true
    },
    {
      id: 'sample-2',
      name: 'Nadia Kusuma',
      attendance: 'Hadir',
      guests: 1,
      message: 'Selamat berbahagia Sekar dan Bima. Sampai bertemu di Pendopo Yogyakarta bulan April nanti.',
      isSample: true
    }
  ]
};

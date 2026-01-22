async function seedProducts() {
  try {
    // Login as seller
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'seller@test.com', password: 'Seller123!' })
    });
    const loginData = await loginRes.json();
    const token = loginData.data.token;
    console.log('Logged in successfully');

    const products = [
      {
        name: 'iPhone 15 Pro Max',
        description: 'Smartphone premium dengan chip A17 Pro dan kamera 48MP. Desain titanium yang elegan dengan fitur action button baru.',
        imageUrl: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500',
        price: 24999000,
        stock: 50
      },
      {
        name: 'MacBook Pro 14"',
        description: 'Laptop profesional dengan chip M3 Pro. Performa luar biasa untuk kreator konten dan developer.',
        imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500',
        price: 35999000,
        stock: 25
      },
      {
        name: 'iPad Pro 12.9"',
        description: 'Tablet dengan chip M2 dan layar Liquid Retina XDR. Sempurna untuk ilustrasi dan editing.',
        imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500',
        price: 18999000,
        stock: 30
      },
      {
        name: 'AirPods Pro 2',
        description: 'TWS premium dengan Active Noise Cancellation dan Adaptive Audio. Suara kristal jernih.',
        imageUrl: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=500',
        price: 3999000,
        stock: 100
      },
      {
        name: 'Apple Watch Ultra 2',
        description: 'Smartwatch untuk petualangan ekstrem dengan GPS dual-frequency dan baterai tahan lama.',
        imageUrl: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=500',
        price: 14999000,
        stock: 40
      },
      {
        name: 'Samsung Galaxy S24 Ultra',
        description: 'Flagship Android dengan AI Features canggih dan S-Pen terintegrasi.',
        imageUrl: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500',
        price: 21999000,
        stock: 45
      }
    ];

    for (const product of products) {
      const res = await fetch('http://localhost:5000/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(product)
      });
      const data = await res.json();
      console.log(`Created: ${product.name} - ${data.success ? 'OK' : data.message}`);
    }

    console.log('Seeding complete!');
  } catch (error) {
    console.error('Error:', error.message);
  }
}

seedProducts();

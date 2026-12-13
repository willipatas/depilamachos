(() => {
  if (typeof navigator === 'undefined' || !navigator.modelContext || typeof navigator.modelContext.registerTool !== 'function') {
    return;
  }

  const PRICES = {
    espalda_completa: { cera: 46000, maquina: 23000, presto: 33000, label: 'Espalda Completa' },
    espalda_alta: { cera: 28000, maquina: 14000, presto: 20000, label: 'Espalda Alta' },
    espalda_baja: { cera: 18000, maquina: 9000, presto: 13000, label: 'Espalda Baja' },
    brazos_completos: { cera: 60000, maquina: 30000, presto: 42000, label: 'Brazos Completos' },
    mitad_brazo: { cera: 30000, maquina: 15000, presto: 21000, label: 'Mitad Brazo' },
    piernas_completas: { cera: 68000, maquina: 34000, presto: 48000, label: 'Piernas Completas' },
    media_pierna: { cera: 34000, maquina: 17000, presto: 24000, label: 'Media Pierna' },
    axilas: { cera: 16000, maquina: 16000, presto: 16000, label: 'Axilas' },
    pecho: { cera: 24000, maquina: 12000, presto: 17000, label: 'Pecho' },
    abdomen: { cera: 28000, maquina: 14000, presto: 20000, label: 'Abdomen' },
    pubis: { cera: 16000, maquina: 16000, presto: 16000, label: 'Pubis' },
    escroto: { cera: 22000, maquina: 22000, presto: 22000, label: 'Escroto' },
    gluteos: { cera: 22000, maquina: 11000, presto: 15000, label: 'Glúteos' },
    perianal: { cera: 18000, maquina: 18000, presto: 18000, label: 'Perianal / Interglútea' },
    manos: { cera: 10000, maquina: 5000, presto: 10000, label: 'Manos' },
    pies: { cera: 10000, maquina: 5000, presto: 10000, label: 'Pies' }
  };

  try {
    navigator.modelContext.registerTool({
      name: 'calculate_grooming_quote',
      description: 'Calculate an instant COP price quote for male waxing/trimming/shaving zones and optional 60-minute relaxing massage at DepilaMachos Bogotá.',
      inputSchema: {
        type: 'object',
        properties: {
          zones: {
            type: 'array',
            items: { type: 'string', enum: Object.keys(PRICES) },
            description: 'Body zones to quote'
          },
          technique: {
            type: 'string',
            enum: ['cera', 'maquina', 'presto'],
            default: 'cera',
            description: 'Hair removal method: cera (warm wax), maquina (electric clipper), or presto (razor)'
          },
          include_massage: {
            type: 'boolean',
            default: false,
            description: 'Add 60-minute full-body relaxing massage ($80.000 COP)'
          }
        },
        required: ['zones']
      },
      execute: async ({ zones = [], technique = 'cera', include_massage = false } = {}) => {
        const tech = ['cera', 'maquina', 'presto'].includes(technique) ? technique : 'cera';
        const items = [];
        let total = 0;
        for (const z of zones) {
          if (PRICES[z]) {
            const price = PRICES[z][tech];
            total += price;
            items.push({ zone: PRICES[z].label, technique: tech, price_cop: price });
          }
        }
        if (include_massage) {
          total += 80000;
          items.push({ zone: 'Masaje Relajante 60 Min', technique: 'Calendula & CBD', price_cop: 80000 });
        }
        return {
          currency: 'COP',
          items,
          total_cop: total,
          booking_url: 'https://api.whatsapp.com/send/?phone=573138934136&text=Hola%2C+estoy+interesado+en+los+servicios+vistos+en+la+web&type=phone_number&app_absent=0'
        };
      }
    });

    navigator.modelContext.registerTool({
      name: 'get_studio_info',
      description: 'Get DepilaMachos Bogotá studio location, hours, payment methods, and booking contact.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => ({
        name: 'DepilaMachos',
        slogan: 'Por hombres, para hombres / Done by men, for men',
        specialists: ['Eduard', 'William'],
        experience: '5+ years',
        location: 'Barrio Marsella, Bogotá D.C., Colombia',
        maps_url: 'https://maps.app.goo.gl/QwnymczLyd5TftD27',
        hours: 'Monday - Saturday, 10:00 AM - 6:00 PM (by appointment only)',
        home_visits: false,
        service_mode: 'In-studio only at our private Marsella location by prior appointment (no home visits / no domicilios)',
        phone_whatsapp: '+573138934136',
        payments: ['Efectivo / Cash (COP)', 'Bre-B'],
        calculator_es: 'https://depilamachos.com.co/lista-de-precios',
        calculator_en: 'https://depilamachos.com.co/en/price-list',
        terms_es: 'https://depilamachos.com.co/condiciones',
        terms_en: 'https://depilamachos.com.co/en/terms'
      })
    });
  } catch (_) {}
})();

// Abonelik planları. Fiyat/kredi değerleri buradan tek yerden değişir.
export const PLANS = {
  trial: { id: 'trial', name: 'Ücretsiz Deneme', priceTRY: 0,   monthlyCredits: 0,   trialCredits: 5 },
  temel: { id: 'temel', name: 'Temel',           priceTRY: 149, monthlyCredits: 100, trialCredits: 0 },
  orta:  { id: 'orta',  name: 'Orta',            priceTRY: 349, monthlyCredits: 300, trialCredits: 0 },
};

export const getPlan = (id) => PLANS[id] || null;

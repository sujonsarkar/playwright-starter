export const storeProducts = {
  backpack: {
    name: 'Sauce Labs Backpack',
    price: '$29.99',
    descriptionText: 'Sly Pack',
  },
  bikeLight: {
    name: 'Sauce Labs Bike Light',
    price: '$9.99',
    descriptionText: 'A red light isn’t the only thing you’ll be seen with',
  },
} as const;

export const expectedInventoryProductCount = 6;

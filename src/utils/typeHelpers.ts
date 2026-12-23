export function nullToUndefined<T>(value: T | null): T | undefined {
  return value === null ? undefined : value;
}

export function nullToUndefinedProduct(product: any) {
  return {
    ...product,
    brand: nullToUndefined(product.brand),
    packaging: nullToUndefined(product.packaging),
    size: nullToUndefined(product.size),
    image: nullToUndefined(product.image),
    thumbnail: nullToUndefined(product.thumbnail),
    price: nullToUndefined(product.price),
    protein: nullToUndefined(product.protein),
    fat: nullToUndefined(product.fat),
    carbohydrates: nullToUndefined(product.carbohydrates),
    calories: nullToUndefined(product.calories),
    salt: nullToUndefined(product.salt),
    sugar: nullToUndefined(product.sugar),
    fiber: nullToUndefined(product.fiber),
    saturatedFat: nullToUndefined(product.saturatedFat),
    monounsaturatedFat: nullToUndefined(product.monounsaturatedFat),
    polyunsaturatedFat: nullToUndefined(product.polyunsaturatedFat),
    cholesterol: nullToUndefined(product.cholesterol),
    sodium: nullToUndefined(product.sodium),
    storageConditions: nullToUndefined(product.storageConditions),
  };
}

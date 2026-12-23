import { ELang } from '~/types';

export interface ILocales {
  lang: ELang;
  data: Record<string, string>;
}

export const locales: ILocales[] = [
  {
    lang: ELang.en,
    data: {
      Home: 'Main',
      Check_Vision: 'Check Vision',
      Statistics: 'Statistics',
      Info: 'Info',
      Contacts: 'Contacts',
      Products: 'Products',
      GenericProducts: 'Generic Products',
      'GenericProducts.Title': 'Generic Products',
      'GenericProducts.AddCategory': 'Add Category',
      'GenericProducts.EditCategory': 'Edit Category',
      'GenericProducts.AddProduct': 'Add Product',
      'GenericProducts.EditProduct': 'Edit Product',
      'GenericProducts.Products': 'Products',
      'GenericProducts.NoProducts': 'No products in this category',
      'GenericProducts.NoCategories':
        'No generic categories yet. Add your first category to get started.',
      'GenericProducts.NoSearchResults': 'No general products found matching your search.',
      'GenericProducts.ConfirmDeleteCategory':
        'Are you sure you want to delete this category and all its products?',
      'GenericProducts.ConfirmDeleteProduct': 'Are you sure you want to delete this product?',
    },
  },
  {
    lang: ELang.es,
    data: {
      Home: 'Base',
      Check_Vision: 'Verificar',
      Statistics: 'Estadísticas',
      Info: 'Info',
      Contacts: 'Contactos',
      Products: 'Productos',
      GenericProducts: 'Productos Generales',
      'GenericProducts.Title': 'Productos Generales',
      'GenericProducts.AddCategory': 'Agregar Categoría',
      'GenericProducts.EditCategory': 'Editar Categoría',
      'GenericProducts.AddProduct': 'Agregar Producto',
      'GenericProducts.EditProduct': 'Editar Producto',
      'GenericProducts.Products': 'Productos',
      'GenericProducts.NoProducts': 'No hay productos en esta categoría',
      'GenericProducts.NoCategories':
        'Aún no hay categorías generales. Agrega tu primera categoría para comenzar.',
      'GenericProducts.NoSearchResults':
        'No se encontraron productos generales que coincidan con tu búsqueda.',
      'GenericProducts.ConfirmDeleteCategory':
        '¿Estás seguro de que quieres eliminar esta categoría y todos sus productos?',
      'GenericProducts.ConfirmDeleteProduct':
        '¿Estás seguro de que quieres eliminar este producto?',
    },
  },
];

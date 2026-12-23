-- Create tables for Mercadona
CREATE TABLE IF NOT EXISTS mercadona_categories
(
    id
    TEXT
    PRIMARY
    KEY,
    name
    TEXT
    NOT
    NULL,
    parent_id
    TEXT,
    order_index
    INTEGER
    DEFAULT
    0,
    is_not_food
    BOOLEAN
    DEFAULT
    false,
    created_at
    TIMESTAMP
    WITH
    TIME
    ZONE
    DEFAULT
    NOW
(
),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

CREATE TABLE IF NOT EXISTS mercadona_products
(
    id
    TEXT
    PRIMARY
    KEY,
    name
    TEXT
    NOT
    NULL,
    description
    TEXT,
    brand
    TEXT,
    quantity
    DECIMAL
(
    10,
    2
) DEFAULT 0,
    packaging TEXT,
    size_format TEXT,
    size DECIMAL
(
    10,
    2
) DEFAULT 0,
    ud_size_format TEXT,
    ud_size DECIMAL
(
    10,
    2
) DEFAULT 0,
    image TEXT,
    thumbnail TEXT,
    images TEXT[],
    product_link TEXT,
    price DECIMAL
(
    10,
    2
) DEFAULT 0,
    price_per_unit DECIMAL
(
    10,
    2
) DEFAULT 0,
    seller TEXT,
    protein DECIMAL
(
    10,
    2
) DEFAULT 0,
    fat DECIMAL
(
    10,
    2
) DEFAULT 0,
    carbohydrates DECIMAL
(
    10,
    2
) DEFAULT 0,
    calories DECIMAL
(
    10,
    2
) DEFAULT 0,
    calories_per_100g DECIMAL
(
    10,
    2
) DEFAULT 0,
    salt DECIMAL
(
    10,
    2
) DEFAULT 0,
    sugar DECIMAL
(
    10,
    2
) DEFAULT 0,
    fiber DECIMAL
(
    10,
    2
) DEFAULT 0,
    saturated_fat DECIMAL
(
    10,
    2
) DEFAULT 0,
    monounsaturated_fat DECIMAL
(
    10,
    2
) DEFAULT 0,
    polyunsaturated_fat DECIMAL
(
    10,
    2
) DEFAULT 0,
    cholesterol DECIMAL
(
    10,
    2
) DEFAULT 0,
    sodium DECIMAL
(
    10,
    2
) DEFAULT 0,
    vitamins TEXT[],
    minerals TEXT[],
    nutri_score TEXT,
    total_dissolved_solids DECIMAL
(
    10,
    2
) DEFAULT 0,
    allergens TEXT[],
    storage_conditions TEXT,
    date TEXT,
    is_disabled BOOLEAN DEFAULT false,
    category_id TEXT REFERENCES mercadona_categories
(
    id
),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP
                         WITH TIME ZONE DEFAULT NOW()
    );

CREATE TABLE IF NOT EXISTS mercadona_category_products
(
    category_id
    TEXT
    REFERENCES
    mercadona_categories
(
    id
),
    product_id TEXT REFERENCES mercadona_products
(
    id
),
    PRIMARY KEY
(
    category_id,
    product_id
)
    );

-- Create tables for Carrefour
CREATE TABLE IF NOT EXISTS carrefour_categories
(
    id
    TEXT
    PRIMARY
    KEY,
    name
    TEXT
    NOT
    NULL,
    parent_id
    TEXT,
    order_index
    INTEGER
    DEFAULT
    0,
    is_not_food
    BOOLEAN
    DEFAULT
    false,
    created_at
    TIMESTAMP
    WITH
    TIME
    ZONE
    DEFAULT
    NOW
(
),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

CREATE TABLE IF NOT EXISTS carrefour_products
(
    id
    TEXT
    PRIMARY
    KEY,
    name
    TEXT
    NOT
    NULL,
    description
    TEXT,
    brand
    TEXT,
    quantity
    DECIMAL
(
    10,
    2
) DEFAULT 0,
    packaging TEXT,
    size_format TEXT,
    size DECIMAL
(
    10,
    2
) DEFAULT 0,
    ud_size_format TEXT,
    ud_size DECIMAL
(
    10,
    2
) DEFAULT 0,
    image TEXT,
    thumbnail TEXT,
    images TEXT[],
    product_link TEXT,
    price DECIMAL
(
    10,
    2
) DEFAULT 0,
    price_per_unit DECIMAL
(
    10,
    2
) DEFAULT 0,
    seller TEXT,
    protein DECIMAL
(
    10,
    2
) DEFAULT 0,
    fat DECIMAL
(
    10,
    2
) DEFAULT 0,
    carbohydrates DECIMAL
(
    10,
    2
) DEFAULT 0,
    calories DECIMAL
(
    10,
    2
) DEFAULT 0,
    calories_per_100g DECIMAL
(
    10,
    2
) DEFAULT 0,
    salt DECIMAL
(
    10,
    2
) DEFAULT 0,
    sugar DECIMAL
(
    10,
    2
) DEFAULT 0,
    fiber DECIMAL
(
    10,
    2
) DEFAULT 0,
    saturated_fat DECIMAL
(
    10,
    2
) DEFAULT 0,
    monounsaturated_fat DECIMAL
(
    10,
    2
) DEFAULT 0,
    polyunsaturated_fat DECIMAL
(
    10,
    2
) DEFAULT 0,
    cholesterol DECIMAL
(
    10,
    2
) DEFAULT 0,
    sodium DECIMAL
(
    10,
    2
) DEFAULT 0,
    vitamins TEXT[],
    minerals TEXT[],
    nutri_score TEXT,
    total_dissolved_solids DECIMAL
(
    10,
    2
) DEFAULT 0,
    allergens TEXT[],
    storage_conditions TEXT,
    date TEXT,
    is_disabled BOOLEAN DEFAULT false,
    category_id TEXT REFERENCES carrefour_categories
(
    id
),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP
                         WITH TIME ZONE DEFAULT NOW()
    );

CREATE TABLE IF NOT EXISTS carrefour_category_products
(
    category_id
    TEXT
    REFERENCES
    carrefour_categories
(
    id
),
    product_id TEXT REFERENCES carrefour_products
(
    id
),
    PRIMARY KEY
(
    category_id,
    product_id
)
    );

-- Create tables for Generic Products
CREATE TABLE IF NOT EXISTS generic_categories
(
    id
    TEXT
    PRIMARY
    KEY,
    name
    TEXT
    NOT
    NULL,
    parent_id
    TEXT,
    order_index
    INTEGER
    DEFAULT
    0,
    created_at
    TIMESTAMP
    WITH
    TIME
    ZONE
    DEFAULT
    NOW
(
),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

CREATE TABLE IF NOT EXISTS generic_products
(
    id
    TEXT
    PRIMARY
    KEY,
    name
    TEXT
    NOT
    NULL,
    description
    TEXT,
    name_en
    TEXT,
    description_en
    TEXT,
    size_format
    TEXT, -- Add this line
    category_id
    TEXT
    REFERENCES
    generic_categories
(
    id
),
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP
                         WITH TIME ZONE DEFAULT NOW()
    );

CREATE TABLE IF NOT EXISTS generic_category_products
(
    category_id
    TEXT
    REFERENCES
    generic_categories
(
    id
),
    product_id TEXT REFERENCES generic_products
(
    id
),
    PRIMARY KEY
(
    category_id,
    product_id
)
    );

CREATE TABLE IF NOT EXISTS generic_product_matching
(
    id
    TEXT
    PRIMARY
    KEY,
    generic_product_id
    TEXT
    REFERENCES
    generic_products
(
    id
),
    seller_product_id TEXT NOT NULL,
    seller TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP
                         WITH TIME ZONE DEFAULT NOW()
    );

-- Create tables for Dishes (Updated structure matching IDish interface)
CREATE TABLE IF NOT EXISTS dishes
(
    id
    TEXT
    PRIMARY
    KEY,
    name
    TEXT
    NOT
    NULL,
    description
    TEXT,
    name_en
    TEXT,
    description_en
    TEXT,
    recipe_en
    TEXT,
    image
    TEXT,
    recipe
    TEXT,
    thumbnail
    TEXT,
    difficulty
    TEXT,    -- easy, medium, hard
    course
    TEXT,
    cuisine
    TEXT,
    preparation_method
    TEXT,
    dietary_category
    TEXT,
    meal_time
    TEXT,
    prep_time
    INTEGER, -- in minutes
    cook_time
    INTEGER, -- in minutes
    min_portions
    INTEGER, -- minimum number of dishes to be made
    expiration_time
    INTEGER, -- in hours
    tags
    TEXT[],
    order_index
    INTEGER,
    created_at
    TIMESTAMP
    WITH
    TIME
    ZONE
    DEFAULT
    NOW
(
),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

-- Simplified dish_products table
CREATE TABLE IF NOT EXISTS dish_products
(
    dish_id
    TEXT
    REFERENCES
    dishes
(
    id
) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    seller TEXT NOT NULL, -- mercadona, carrefour, etc.
    PRIMARY KEY
(
    dish_id,
    product_id,
    seller
)
    );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_mercadona_categories_parent_id ON mercadona_categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_mercadona_products_category_id ON mercadona_products(category_id);
CREATE INDEX IF NOT EXISTS idx_carrefour_categories_parent_id ON carrefour_categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_carrefour_products_category_id ON carrefour_products(category_id);
CREATE INDEX IF NOT EXISTS idx_generic_categories_parent_id ON generic_categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_generic_products_category_id ON generic_products(category_id);
-- Update the index (remove the category_id index)
-- DROP INDEX IF EXISTS idx_dishes_category_id;

-- Create updated_at trigger function
CREATE
OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at
= NOW();
RETURN NEW;
END;
$$
language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_mercadona_categories_updated_at
    BEFORE UPDATE
    ON mercadona_categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mercadona_products_updated_at
    BEFORE UPDATE
    ON mercadona_products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_carrefour_categories_updated_at
    BEFORE UPDATE
    ON carrefour_categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_carrefour_products_updated_at
    BEFORE UPDATE
    ON carrefour_products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_generic_categories_updated_at
    BEFORE UPDATE
    ON generic_categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_generic_products_updated_at
    BEFORE UPDATE
    ON generic_products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dishes_updated_at
    BEFORE UPDATE
    ON dishes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add missing columns to the existing dishes table
ALTER TABLE dishes
    ADD COLUMN IF NOT EXISTS size_format TEXT,
    ADD COLUMN IF NOT EXISTS size DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS brand TEXT,
    ADD COLUMN IF NOT EXISTS quantity DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS packaging TEXT,
    ADD COLUMN IF NOT EXISTS product_link TEXT,
    ADD COLUMN IF NOT EXISTS price DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS price_per_unit DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS protein DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS fat DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS carbohydrates DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS calories DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS calories_per_100g DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS salt DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS sugar DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS fiber DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS saturated_fat DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS monounsaturated_fat DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS polyunsaturated_fat DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS cholesterol DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS sodium DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS vitamins TEXT[],
    ADD COLUMN IF NOT EXISTS minerals TEXT[],
    ADD COLUMN IF NOT EXISTS nutri_score TEXT,
    ADD COLUMN IF NOT EXISTS total_dissolved_solids DECIMAL (10,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS allergens TEXT[],
    ADD COLUMN IF NOT EXISTS storage_conditions TEXT,
    ADD COLUMN IF NOT EXISTS date TEXT,
    ADD COLUMN IF NOT EXISTS is_disabled BOOLEAN DEFAULT false,
    ADD COLUMN IF NOT EXISTS category_id TEXT;

-- Fix the naming convention mismatches in your existing dishes table
-- (These columns already exist but with different names)

-- Rename existing columns to match the interface naming convention
ALTER TABLE dishes RENAME COLUMN preparation_method TO "preparationMethod";
ALTER TABLE dishes RENAME COLUMN dietary_category TO "dietaryCategory";
ALTER TABLE dishes RENAME COLUMN meal_time TO "mealTime";
ALTER TABLE dishes RENAME COLUMN cook_time TO "cookTime";
ALTER TABLE dishes RENAME COLUMN order_index TO "orderIndex";
ALTER TABLE dishes RENAME COLUMN name_en TO "nameEn";
ALTER TABLE dishes RENAME COLUMN description_en TO "descriptionEn";
ALTER TABLE dishes RENAME COLUMN recipe_en TO "recipeEn";

-- Create prices table
CREATE TABLE IF NOT EXISTS prices
(
    date
    DATE
    NOT
    NULL,
    seller
    TEXT
    NOT
    NULL,
    total_products
    INTEGER
    NOT
    NULL
    DEFAULT
    0,
    prices
    JSONB
    NOT
    NULL
    DEFAULT
    '{}', -- Format: {price: productId}
    created_at
    TIMESTAMP
    WITH
    TIME
    ZONE
    DEFAULT
    NOW
(
),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY
(
    date,
    seller
)
    );

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_prices_seller ON prices(seller);
CREATE INDEX IF NOT EXISTS idx_prices_date ON prices(date);

-- Create trigger for updated_at column
CREATE TRIGGER update_prices_updated_at
    BEFORE UPDATE
    ON prices
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- policies to rewrite images in dishes
create
policy "Allow authenticated uploads dishes"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'dishes');

create
policy "Allow authenticated read dishes"
on storage.objects
for
select
    to authenticated
    using (bucket_id = 'dishes');

create
policy "Allow authenticated delete dishes"
on storage.objects
for delete
to authenticated
using (bucket_id = 'dishes');

-- policies to rewrite images in dish-images
create
policy "Public read for dish-images"
  on storage.objects for
select
    to public
    using (bucket_id = 'dish-images');

create
policy "Public insert for dish-images"
on storage.objects
for insert
to public
with check (bucket_id = 'dish-images');

create
policy "Allow authenticated uploads dish-images"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'dish-images');

create
policy "Allow authenticated read dish-images"
on storage.objects
for
select
    to authenticated
    using (bucket_id = 'dish-images');

create
policy "Allow authenticated delete dish-images"
on storage.objects
for delete
to authenticated
using (bucket_id = 'dish-images');

-- policies to rewrite images in generic-product-images
create
policy "Public read for generic-product-images"
  on storage.objects for
select
    to public
    using (bucket_id = 'generic-product-images');

create
policy "Allow authenticated uploads generic-product-images"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'generic-product-images');

create
policy "Allow authenticated read generic-product-images"
on storage.objects
for
select
    to authenticated
    using (bucket_id = 'generic-product-images');

create
policy "Allow authenticated delete generic-product-images"
on storage.objects
for delete
to authenticated
using (bucket_id = 'generic-product-images');

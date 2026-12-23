import React from 'react';
import Typography from '@mui/material/Typography';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { IReduxStore } from '~/store/store';
import { ESeller, EProductsTypes } from '~/types/IProduct';
import './home.scss';

const Home = () => {
  const { t } = useTranslation();

  // Select Mercadona products from Redux store
  const productsState = useSelector((state: IReduxStore) => state.products);
  const mercadonaProducts = productsState[ESeller.MERCADONA];
  const mercadonaProductsList = mercadonaProducts[EProductsTypes.PRODUCT];

  // Select unique sizeFormat and packaging from Mercadona products
  // const uniqueSizeFormats = React.useMemo(() => {
  //   const sizeFormats = mercadonaProductsList
  //     .map(product => product.sizeFormat)
  //     .filter((format): format is string => format !== undefined && format !== null);
  //   return Array.from(new Set(sizeFormats));
  // }, [mercadonaProductsList]);

  const uniquePackaging = React.useMemo(() => {
    const packaging = mercadonaProductsList
      .map(product => product.packaging)
      .filter((pkg): pkg is string => pkg !== undefined && pkg !== null);
    return Array.from(new Set(packaging));
  }, [mercadonaProductsList]);

  return (
    <div className='home-wrapper'>
      <Typography variant='h4' component='h1'>
        {t('Home.Menu')}
      </Typography>
    </div>
  );
};

export default Home;

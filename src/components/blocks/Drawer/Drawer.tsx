import CssBaseline from '@mui/material/CssBaseline';
import Divider from '@mui/material/Divider';
import DrawerMUI from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import SvgIcon from '@mui/material/SvgIcon';
import Tooltip from '@mui/material/Tooltip';
import cn from 'classnames';
import React, { FC, SVGProps, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { HomeIcon, ArrowRightIcon, ListIcon, MenuIcon } from '~/assets/icons';
import { ROUTES } from '~/constants';
import { AppBar } from '~/components/blocks/AppBar/AppBar';
import i18n, { getLocales } from '~/services/i18n';
import { ELang } from '~/types/ILang';
import './drawer.scss';

interface IDrawerItem {
  item?: {
    label: string;
    link: string;
    Icon: typeof SvgIcon | FC<SVGProps<SVGSVGElement>>;
  };
  divider?: boolean;
}

interface IOwnProps {
  children: React.JSX.Element;
}

type DrawerWrapperProps = IOwnProps;

export const Drawer = ({ children }: DrawerWrapperProps): React.JSX.Element => {
  const currentLang = i18n.language as ELang;

  const ITEMS: IDrawerItem[] = [
    {
      item: {
        label: getLocales(currentLang, 'Home'),
        link: ROUTES.HOME,
        Icon: HomeIcon,
      },
    },
    {
      item: {
        label: getLocales(currentLang, 'Dishes'),
        link: ROUTES.DISHES,
        Icon: MenuIcon,
      },
    },
    {
      item: {
        label: getLocales(currentLang, 'Products'),
        link: ROUTES.PRODUCTS,
        Icon: ListIcon,
      },
    },
  ];

  const { pathname } = useLocation();

  const [isOpen, setIsOpen] = useState<boolean>(false);

  const toggleOpenMenu = (): void => {
    setIsOpen(!isOpen);
  };

  const arrowIcon = !isOpen ? <ArrowRightIcon /> : <ArrowRightIcon className='rotate180' />;
  return (
    <div className={'drawer-wrapper'}>
      <CssBaseline />
      <AppBar
        isDrawerOpen={isOpen}
        toggleDrawerOpen={toggleOpenMenu}
        className={cn('app-bar', { 'drawer-app-bar-shift': isOpen })}
      />
      <DrawerMUI
        variant='permanent'
        className={cn('drawer', { 'drawer-open': isOpen })}
        classes={{
          paper: cn({
            'drawer-open': isOpen,
            'drawer-close': !isOpen,
          }),
        }}
        open={isOpen}
      >
        <div className={'drawer-toolbar'}>
          <IconButton onClick={toggleOpenMenu}>{arrowIcon}</IconButton>
        </div>
        <Divider />
        <List className='drawer-list'>
          {ITEMS.map((i: IDrawerItem, idx: number) => {
            if (i.divider) {
              return <Divider key={`divider${idx}`} />;
            }

            const { item } = i;

            if (!item) {
              return null;
            }

            const DrawerIcon = item.Icon;
            const selected = item.link === pathname;
            const iconClass = selected ? 'icon-tab-active' : 'icon-tab';
            const labelClass = selected ? 'drawer-item-label-active' : 'drawer-item-label';

            return (
              <Link to={item.link} key={`${item.link}${item.label}`}>
                <Tooltip title={item.label} placement='right'>
                  <div className='drawer-list-item'>
                    <div className='drawer-list-item-icon'>
                      <DrawerIcon className={iconClass} />
                    </div>
                    {isOpen && <div className={labelClass}>{item.label}</div>}
                  </div>
                </Tooltip>
              </Link>
            );
          })}
        </List>
      </DrawerMUI>
      <div className={'drawer-content'}>{children}</div>
    </div>
  );
};

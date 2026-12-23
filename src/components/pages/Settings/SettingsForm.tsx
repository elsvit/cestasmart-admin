import React from 'react';
// import {withFormik, FormikProps} from 'formik';
// import * as yup from 'yup';
// import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';

import { ISettings } from '~/types/ISettings';

import './settings.scss';
import { Confirm } from '~/components/modals';

export interface OwnProps {
  title: string;
  settings: Maybe<ISettings>;
  onSubmit: (val: ISettings) => void;
  onCancel: () => void;
  resetStorage: () => void;

  // handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  // handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  // handleReset: () => void;
  // values: ISettings;
  // errors: {
  //   distance?: string;
  //   correctPercent?: string;
  // };
}

// type ISettingsProfileForm = OwnProps & FormikProps<ISettings>;
type ISettingsProfileForm = OwnProps;

export const SettingsForm = ({
  onCancel,
  resetStorage,
  title,
  // values,
  // errors = {},
  // handleSubmit,
  // handleChange,
  // handleReset,
}: ISettingsProfileForm): React.JSX.Element => {
  const { t } = useTranslation();

  const handleResetStorage = () => {
    Confirm({
      onSubmit: resetStorage,
      message: t('Settings.All_data_in_local_storage'),
    });
  };

  return (
    <div className='form-wrapper'>
      <Typography variant='h5'>{title}</Typography>

      <Divider className={'under-form-section'} />
      <div className={'under-form-section'}>
        <Button type='submit' variant='contained' onClick={handleResetStorage}>
          {t('Settings.Reset_Local_Storage')}
        </Button>
      </div>
    </div>
  );
};

// export default withFormik<OwnProps, ISettings>({
//   mapPropsToValues(props) {
//     return props.settings || DEFAULT_SETTINGS;
//   },
//   validationSchema,
//   validateOnChange: false,
//   enableReinitialize: true,
//   async handleSubmit(values, {props}) {
//     props.onSubmit(values);
//   },
// })(SettingsForm);

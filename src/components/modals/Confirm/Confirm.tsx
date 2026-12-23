import React, { useState } from 'react';
import { Dialog } from '@headlessui/react';
import Button from '@mui/material/Button';

import './confirm.scss';

interface IConfirm {
  title?: string;
  message?: string;
  submitText?: string;
  cancelText?: string;
  onSubmit?: () => void;
  render?: () => React.JSX.Element;
  isOpen?: boolean;
  onClose?: () => void;
}

const Confirm: React.FC<IConfirm> = ({
  title = 'Are you sure?',
  message = 'Confirm to do this',
  onSubmit,
  submitText = 'Yes',
  cancelText = 'No',
  render,
  isOpen = false,
  onClose,
}) => {
  const handleSubmit = () => {
    if (onSubmit) {
      onSubmit();
    }
    if (onClose) {
      onClose();
    }
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onClose={handleClose} className='relative z-50'>
      {/* Background overlay */}
      <div className='fixed inset-0 bg-black/30' aria-hidden='true' />

      {/* Full-screen container to center the panel */}
      <div className='fixed inset-0 flex items-center justify-center p-4'>
        <Dialog.Panel className='confirm-wrapper'>
          <Dialog.Title className='text-lg font-medium mb-2'>{title}</Dialog.Title>

          <Dialog.Description className='mb-4'>{message}</Dialog.Description>

          {render && <div className='confirm-render-wrapper mb-4'>{render()}</div>}

          <div className='flex gap-2 justify-end'>
            <Button type='button' onClick={handleClose} variant='outlined'>
              {cancelText}
            </Button>
            {onSubmit && (
              <Button type='button' color='primary' variant='contained' onClick={handleSubmit}>
                {submitText}
              </Button>
            )}
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

// Helper function to create a programmatic confirm dialog
const confirm = (options: Omit<IConfirm, 'isOpen' | 'onClose'>) => {
  return new Promise<boolean>(resolve => {
    const ConfirmWrapper: React.FC = () => {
      const [isOpen, setIsOpen] = useState(true);

      const handleSubmit = () => {
        if (options.onSubmit) {
          options.onSubmit();
        }
        setIsOpen(false);
        resolve(true);
      };

      const handleClose = () => {
        setIsOpen(false);
        resolve(false);
      };

      return <Confirm {...options} isOpen={isOpen} onClose={handleClose} onSubmit={handleSubmit} />;
    };

    // You would need to render this component in a portal or modal container
    // For now, this is a simplified version that maintains the original API
    return <ConfirmWrapper />;
  });
};

export default Confirm;
export { confirm };

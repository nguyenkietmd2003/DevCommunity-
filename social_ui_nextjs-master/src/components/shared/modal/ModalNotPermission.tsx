import { Modal, ModalProps } from 'antd';
import { useDispatch, useSelector } from 'react-redux';

import { modalSelector } from '@store/modal/modal.slice';
import { BaseButton } from '../buttons';
import { modalActions } from '@store/action';

interface IProps extends ModalProps {
  modalId: string;
}

export const ModalNotPermission = ({ modalId }: IProps) => {
  const dispatch = useDispatch();

  const modalState = useSelector(modalSelector);
  const modal = modalState[modalId];

  const closeModal = () => {
    dispatch(modalActions.closeModal({ modalId }));
  };

  return (
    <Modal
      open={modal.open}
      destroyOnClose
      closable={false}
      style={{ zIndex: 99 }}
      centered
      title={null}
      footer={null}
      onCancel={closeModal}
    >
      <div className="text-center">
        <div className="relative pb-5 border-b border-gray_100">
          <div className="text-2xl font-bold text-gray_800">Thông báo</div>

          <button
            className="absolute top-0 right-0 w-6 h-6 rounded-full bg-gray_100 flex justify-center items-center"
            onClick={closeModal}
          >
            close
          </button>
        </div>

        <img src="/img/no_event.png" width={160} height={160} alt="" className="mt-8 mx-auto" />

        <div className="text-lg text-purple_700 font-medium my-8">
          <div>Rất tiếc !</div>
          <div>Bạn không có quyền thực hiện chức năng này</div>
        </div>

        <div className="flex">
          <BaseButton className="h-12 flex-1 bg-primary" onClick={closeModal}>
            Đóng
          </BaseButton>
        </div>
      </div>
    </Modal>
  );
};

import Image from 'next/image';
import { useDispatch } from 'react-redux';
import { BaseButton } from '../buttons';
import { ConfirmModal } from './ModalController';
import { modalActions } from '@store/action';

interface IProps {
  modalId: string;
  title: string;
  handleRemove: () => void;
}

function ModalRemove({ modalId, title, handleRemove }: IProps) {
  const dispatch = useDispatch();

  const handleClick = () => {
    handleRemove();
    dispatch(
      modalActions.closeModal({
        modalId,
      })
    );
  };
  return (
    <ConfirmModal modalId={modalId} width={480} title="Xác nhận">
      <div className="flex flex-col gap-8 items-center mb-8">
        <Image src={'/img/remove.svg'} width={175} height={160} alt="" />
        <p className="text-lg font-medium text-secondary_500">{title}</p>
      </div>
      <div className="flex items-center gap-4">
        <BaseButton
          onClick={() =>
            dispatch(
              modalActions.closeModal({
                modalId,
              })
            )
          }
          outline
          className="h-12 w-full !text-base"
        >
          Huỷ
        </BaseButton>
        <BaseButton onClick={handleClick} className="h-12 w-full bg-red-600 !text-base">
          Xác nhận
        </BaseButton>
      </div>
    </ConfirmModal>
  );
}

export default ModalRemove;

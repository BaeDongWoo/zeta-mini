import { useLayoutEffect, useRef } from 'react';

interface ConfirmDialogProps {
    title: string;
    description: string;
    cancelLabel: string;
    confirmLabel: string;
    onCancel: () => void;
    onConfirm: () => void;
}

const ConfirmDialog = ({ title, description, cancelLabel, confirmLabel, onCancel, onConfirm }: ConfirmDialogProps) => {
    const dialog = useRef<HTMLDialogElement>(null);
    useLayoutEffect(() => {
        const element = dialog.current!;
        element.showModal();
        return () => { if (element.open) element.close(); };
    }, []);
    return <dialog ref={dialog} onCancel={(event) => { event.preventDefault(); onCancel(); }}
        className="fixed inset-0 m-auto box-border max-h-[calc(100%-48px)] w-max max-w-[calc(100%-48px)] rounded-2xl border border-solid border-[#686475] bg-[#27262f] p-5 font-sans text-white backdrop:bg-black/10">
        <h2 className="my-[0.83em] text-[1.5em] font-bold">{title}</h2>
        <p className="my-4">{description}</p>
        <div className="flex justify-end gap-2">
            <button type="button" onClick={onCancel} className="cursor-pointer rounded-lg border-0 bg-[#efefef] px-4 py-2 text-black">{cancelLabel}</button>
            <button type="button" onClick={onConfirm} className="cursor-pointer rounded-lg border-0 bg-[#8972ba] px-4 py-2 text-white">{confirmLabel}</button>
        </div>
    </dialog>;
};

export { ConfirmDialog };

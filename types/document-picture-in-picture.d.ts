export {};

declare global {
    interface DocumentPictureInPictureOptions {
        width?: number;
        height?: number;
    }

    interface DocumentPictureInPicture extends EventTarget {
        readonly window: Window | null;

        requestWindow(options?: DocumentPictureInPictureOptions): Promise<Window>;
    }

    interface Window {
        readonly documentPictureInPicture?: DocumentPictureInPicture;
    }
}

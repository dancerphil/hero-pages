export const IMAGE_MAX_BYTES = 2 * 1024 * 1024;

export async function compressImage(file: File) {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('图片压缩失败');
    let scale = 1;
    let quality = 0.9;
    while (true) {
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', quality));
        if (!blob) throw new Error('图片压缩失败');
        if (blob.size <= IMAGE_MAX_BYTES) {
            bitmap.close();
            return new File([blob], file.name.replace(/\.[^.]+$/, '.webp'), { type: 'image/webp' });
        }
        if (quality > 0.6) quality -= 0.1;
        else scale *= 0.8;
    }
}

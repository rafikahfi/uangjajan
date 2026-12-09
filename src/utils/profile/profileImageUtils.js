export function compressProfileImage(file) {
  return new Promise((resolve, reject) => {
    const imageUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      const maxDimension = 512;
      const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));

      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);

      const context = canvas.getContext("2d");

      if (!context) {
        URL.revokeObjectURL(imageUrl);
        reject(new Error("Gagal memproses gambar."));
        return;
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      try {
        const compressedImage = canvas.toDataURL("image/jpeg", 0.8);
        URL.revokeObjectURL(imageUrl);
        resolve(compressedImage);
      } catch {
        URL.revokeObjectURL(imageUrl);
        reject(new Error("Gagal mengompres gambar."));
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      reject(new Error("Gambar tidak dapat dibaca."));
    };

    image.src = imageUrl;
  });
}

// Keep the currently visible image until its replacement can be painted.
export function decodedImage(src) {
  const image = new Image();
  if (image.decode) {
    image.src = src;
    return image.decode().then(() => image);
  }

  return new Promise((resolve, reject) => {
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

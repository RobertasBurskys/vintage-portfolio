import styles from "./collection-image-grid.module.css";

export function CollectionImageGrid({
  images,
  title,
  placeholder,
}: {
  images: string[];
  title: string;
  placeholder: string;
}) {
  if (images.length === 0) {
    return (
      <div className={styles.grid}>
        <div className={`image-placeholder ${styles.placeholder}`}>{placeholder}</div>
      </div>
    );
  }

  const countClass = [
    styles.one,
    styles.two,
    styles.three,
    styles.four,
  ][Math.min(images.length, 4) - 1];

  return (
    <div className={`${styles.grid} ${countClass}`}>
      {images.map((image, index) => (
        <img
          key={`${image}-${index}`}
          className={styles.image}
          src={image}
          alt={`${title} object ${index + 1}`}
        />
      ))}
    </div>
  );
}

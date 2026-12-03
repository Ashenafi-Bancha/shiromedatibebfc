/** Privacy-friendly embed for YouTube links; any other URL becomes a plain link. */
export function VideoEmbed({ url, title }: { url: string; title: string }) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (!m) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="link-underline font-semibold">
        Watch: {title} ↗
      </a>
    );
  }
  return (
    <div className="relative aspect-video overflow-hidden rounded-[var(--radius-card)] bg-ink">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${m[1]}`}
        title={title}
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
}

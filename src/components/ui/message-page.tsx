type MessagePageProps = { title: string; description: string; children?: React.ReactNode };

/** Pantalla para listas vacías, errores y páginas inexistentes. */
export function MessagePage({ title, description, children }: MessagePageProps) {
  return (
    <div className="mx-auto grid max-w-md justify-items-center gap-3 px-4 py-16 text-center">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="text-muted-foreground">{description}</p>
      {children && <div className="mt-2">{children}</div>}
    </div>
  );
}

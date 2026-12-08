"use client";

export function DeleteListingButton({
  action,
  title,
}: {
  action: () => Promise<void>;
  title: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Excluir permanentemente "${title}"? Esta ação não pode ser desfeita.`)) {
          e.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        className="text-xs font-semibold px-3 h-8 flex items-center rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
      >
        Excluir
      </button>
    </form>
  );
}

import { X } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  previewUrl?: string;
};

export default function PreviewModal({ open, onClose, previewUrl }: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-2xl w-[min(1200px,95vw)] h-[min(800px,90vh)] overflow-hidden">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div className="text-sm font-medium truncate">Preview</div>
          <button onClick={onClose} className="rounded-md border px-2 py-1 text-sm hover:bg-gray-50">
            <X className="h-4 w-4" />
          </button>
        </div>

        <iframe
          key={previewUrl || "blank"}
          src={previewUrl || "about:blank"}
          title="mailing-preview"
          className="w-full h-[calc(100%-44px)] border-0"
        />
      </div>
    </div>
  );
}

// Flaticon's free licence asks for credit. Put this somewhere in your footer.
export default function IconCredit({ className = "" }: { className?: string }) {
  return (
    <a href="https://www.flaticon.com/uicons" target="_blank" rel="noopener noreferrer" className={`text-xs underline-offset-2 hover:underline ${className}`}>
      Icons by Flaticon
    </a>
  );
}

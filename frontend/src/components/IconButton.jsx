export default function IconButton({ icon: Icon, label, ...props }) {
  return (
    <button type="button" className="shell-icon-button" aria-label={label} title={label} {...props}>
      <Icon aria-hidden="true" />
    </button>
  );
}

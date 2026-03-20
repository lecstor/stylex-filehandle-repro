import * as stylex from "@stylexjs/stylex";

type ButtonProps = {
  label: string;
  onClick?: () => void;
};

const styles = stylex.create({
  base: {
    color: "white",
    backgroundColor: "#0066cc",
    padding: "8px 16px",
    borderRadius: "4px",
    border: "none",
    cursor: "pointer",
    fontSize: "14px",
  },
});

export function Button({ label, onClick }: ButtonProps) {
  return (
    <button {...stylex.props(styles.base)} onClick={onClick}>
      {label}
    </button>
  );
}

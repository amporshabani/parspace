import { Button } from "@/shared/components/ui/button";

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  onClick: (e: React.MouseEvent) => void;
  disabled?: boolean;
  destructive?: boolean;
}

const MenuItem = ({ icon, label, onClick, disabled, destructive }: MenuItemProps) => (
  <Button
    disabled={disabled}
    onClick={onClick}
    variant={destructive ? "destructive" : "ghost"}
    className="justify-start rounded-sm px-1!"
  >
    {icon}
    {label}
  </Button>
);

export default MenuItem;

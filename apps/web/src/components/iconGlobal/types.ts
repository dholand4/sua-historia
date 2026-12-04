export type IconName =
  | 'compass'
  | 'bookMarked'
  | 'bookOpen'
  | 'plus'
  | 'search'
  | 'play'
  | 'heart'
  | 'trash'
  | 'user'
  | 'users'
  | 'x'
  | 'menu'
  | 'panelLeftClose'
  | 'panelLeftOpen'
  | 'panelRightClose'
  | 'panelRightOpen'
  | 'sliders'
  | 'send'
  | 'undo'
  | 'rotateCcw'
  | 'arrowUp'
  | 'arrowLeft'
  | 'arrowDown'
  | 'chevronLeft'
  | 'chevronRight'
  | 'chevronUp'
  | 'chevronDown'
  | 'pencil'
  | 'helpCircle'
  | 'slash'
  | 'cpu'
  | 'logOut'
  | 'sparkles'
  | 'check'
  | 'upload'
  | 'image'
  | 'alertCircle'
  | 'key';

export interface IIconGlobalProps {
  name: IconName;
  size?: number;
  filled?: boolean;
  className?: string;
}

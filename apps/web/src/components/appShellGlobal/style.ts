import styled from 'styled-components';
import { NavLink } from 'react-router-dom';
import type { ISidebarStateProps } from './types';

export const Layout = styled.div<{ $alwaysDrawer?: boolean; $collapsed?: boolean }>`
  display: ${({ $alwaysDrawer }) => ($alwaysDrawer ? 'block' : 'flex')};
  min-height: 100dvh;
  background-color: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
`;

export const MobileOverlay = styled.div<ISidebarStateProps>`
  display: ${({ $alwaysDrawer, $isOpen }) => ($alwaysDrawer && $isOpen ? 'block' : 'none')};
  position: fixed;
  inset: 0;
  background: ${({ theme }) => theme.colors.overlay};
  backdrop-filter: blur(4px);
  z-index: 40;

  ${({ theme }) => theme.media.tablet} {
    display: ${({ $isOpen }) => ($isOpen ? 'block' : 'none')};
  }
`;

export const Sidebar = styled.aside<ISidebarStateProps>`
  width: ${({ $collapsed, theme }) =>
    $collapsed ? `${theme.layout.sidebarCollapsedWidth}px` : `${theme.layout.sidebarWidth}px`};
  flex-shrink: 0;
  background: ${({ theme }) => theme.colors.sidebar};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  position: ${({ $alwaysDrawer }) => ($alwaysDrawer ? 'fixed' : 'sticky')};
  left: 0;
  top: 0;
  height: 100vh;
  z-index: 41;
  display: flex;
  flex-direction: column;
  user-select: none;
  transition:
    width ${({ theme }) => theme.transitions.fast},
    transform 0.2s ease;
  transform: ${({ $alwaysDrawer, $isOpen }) =>
    $alwaysDrawer ? `translateX(${$isOpen ? '0' : '-104%'})` : 'none'};

  ${({ theme }) => theme.media.tablet} {
    position: fixed;
    left: 0;
    top: 0;
    height: 100dvh;
    width: 280px;
    max-width: 85vw;
    padding-top: env(safe-area-inset-top, 0px);
    transform: translateX(${({ $isOpen }) => ($isOpen ? '0' : '-104%')});
    box-shadow: ${({ theme }) => theme.shadows.drawer};
  }
`;

export const BrandBar = styled.div<{ $compact?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: ${({ $compact }) => ($compact ? 'center' : 'space-between')};
  gap: 8px;
  padding: 14px 14px;
  flex-shrink: 0;
`;

export const BrandButton = styled.button`
  appearance: none;
  border: 0;
  background: transparent;
  padding: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  min-width: 0;

  &:hover span {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

export const BrandLogoWrap = styled.span`
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.background};
  border: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform ${({ theme }) => theme.transitions.fast};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  ${BrandButton}:hover & {
    transform: scale(1.05);
  }
`;

export const BrandName = styled.span`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: ${({ theme }) => theme.fontSizes.lg}px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.colors.text};
  transition: color ${({ theme }) => theme.transitions.fast};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const CollapseBtn = styled.button`
  appearance: none;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.prose};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    color: ${({ theme }) => theme.colors.textWhite};
  }

  ${({ theme }) => theme.media.tablet} {
    display: none;
  }
`;

export const MobileCloseBtn = styled(CollapseBtn)`
  display: none;

  ${({ theme }) => theme.media.tablet} {
    display: inline-flex;
  }
`;

export const CtaWrap = styled.div`
  padding: 0 12px 12px;
  flex-shrink: 0;
`;

export const PrimarySidebarCta = styled.button<{ $compact?: boolean }>`
  appearance: none;
  width: 100%;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.primaryContrast};
  box-shadow: ${({ theme }) => theme.shadows.cta};
  padding: ${({ $compact }) => ($compact ? '10px 0' : '10px 14px')};
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
  transition:
    background ${({ theme }) => theme.transitions.fast},
    transform ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.primaryLight};
  }
`;

export const NavList = styled.nav`
  padding: 0 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex-shrink: 0;
`;

export const NavItem = styled(NavLink)<{ $compact?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: ${({ $compact }) => ($compact ? 'center' : 'flex-start')};
  gap: ${({ $compact }) => ($compact ? '0' : '12px')};
  padding: ${({ $compact }) => ($compact ? '10px 0' : '10px 14px')};
  border-radius: ${({ theme }) => theme.radii.md}px;
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.textSoft};
  transition:
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};
  white-space: nowrap;
  overflow: hidden;

  svg {
    color: ${({ theme }) => theme.colors.muted};
    transition: color ${({ theme }) => theme.transitions.fast};
  }

  &:hover {
    background: ${({ theme }) => theme.colors.panel3};
    color: ${({ theme }) => theme.colors.text};
  }

  &.active {
    background: ${({ theme }) => theme.colors.tonalContainer};
    color: ${({ theme }) => theme.colors.tonalContainerText};

    svg {
      color: ${({ theme }) => theme.colors.tonalContainerText};
    }
  }
`;

export const RecentSection = styled.div`
  margin-top: 20px;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  padding-top: 12px;
`;

export const RecentHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px 8px;
  flex-shrink: 0;

  span {
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
    color: ${({ theme }) => theme.colors.subtle};
  }
`;

export const RecentList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 4px 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const RecentEmpty = styled.p`
  margin: 0;
  padding: 8px 10px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.dim};
  line-height: 1.55;
`;

export const RecentStoryBtn = styled.button<{ $selected?: boolean; $compact?: boolean }>`
  appearance: none;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: ${({ $compact }) => ($compact ? 'center' : 'flex-start')};
  gap: 10px;
  padding: ${({ $compact }) => ($compact ? '8px 4px' : '8px 10px')};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ $selected }) => ($selected ? 'rgba(255, 255, 255, 0.25)' : 'transparent')};
  background: ${({ $selected, theme }) => ($selected ? theme.colors.panel3 : 'transparent')};
  color: ${({ $selected, theme }) => ($selected ? theme.colors.textWhite : theme.colors.textSoft)};
  text-align: left;
  transition:
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: rgba(40, 42, 44, 0.65);
    color: ${({ theme }) => theme.colors.textWhite};
  }
`;

export const RecentThumb = styled.span<{ $selected?: boolean }>`
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  border: 1px solid
    ${({ $selected, theme }) => ($selected ? 'rgba(168, 199, 250, 0.8)' : theme.colors.border)};
  background: ${({ theme }) => theme.gradients.coverFallback};
  color: ${({ theme }) => theme.colors.teal};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

export const RecentMeta = styled.div`
  min-width: 0;
  flex: 1;

  strong {
    display: block;
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    font-weight: ${({ theme }) => theme.fontWeights.medium};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  small {
    display: block;
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
    color: ${({ theme }) => theme.colors.subtle};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

export const SidebarFooter = styled.div`
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  padding: 10px 10px calc(10px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-shrink: 0;
  background: ${({ theme }) => theme.colors.panel};
`;

export const ProfileStripRow = styled.div<{ $compact?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: ${({ $compact }) => ($compact ? 'center' : 'space-between')};
  gap: 6px;
`;

export const ProfileStripBtn = styled.button<{ $compact?: boolean }>`
  appearance: none;
  border: 0;
  background: transparent;
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: ${({ $compact }) => ($compact ? 'center' : 'flex-start')};
  gap: 10px;
  padding: ${({ $compact }) => ($compact ? '8px 0' : '8px 10px')};
  border-radius: ${({ theme }) => theme.radii.md}px;
  text-align: left;
  transition: background ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.panel3};
  }
`;

export const AvatarCircle = styled.span`
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background: ${({ theme }) => theme.colors.panel3};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  flex-shrink: 0;
`;

export const UserInfo = styled.div`
  min-width: 0;
  flex: 1;

  strong {
    display: block;
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
    color: ${({ theme }) => theme.colors.text};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  small {
    display: block;
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
    color: ${({ theme }) => theme.colors.muted};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

export const LogoutButton = styled.button<{ $compact?: boolean }>`
  appearance: none;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: transparent;
  color: ${({ theme }) => theme.colors.muted};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: ${({ $compact }) => ($compact ? '7px' : '6px 10px')};
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: ${({ $compact }) => ($compact ? 'auto' : '100%')};
  transition:
    background ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: rgba(242, 139, 130, 0.12);
    border-color: rgba(242, 139, 130, 0.45);
    color: ${({ theme }) => theme.colors.red};
  }
`;

export const Main = styled.main`
  flex: 1;
  min-width: 0;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.background};
  background-image: ${({ theme }) => theme.gradients.ambientBackdrop};
`;

export const StickyHeader = styled.header`
  position: sticky;
  top: 0;
  z-index: 30;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: rgba(19, 19, 20, 0.92);
  backdrop-filter: blur(20px);
  padding-top: env(safe-area-inset-top, 0px);
`;

export const HeaderInner = styled.div`
  max-width: ${({ theme }) => theme.layout.containerMaxWidth}px;
  margin: 0 auto;
  padding: 12px 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;

  ${({ theme }) => theme.media.mobile} {
    padding: 8px 14px 10px;
    gap: 8px;
  }
`;

export const TopbarRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
`;

export const TopbarLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
`;

export const TopbarTitleGroup = styled.div`
  min-width: 0;
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
`;

export const BackButton = styled.button`
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel2};
  color: ${({ theme }) => theme.colors.textSoft};
  border-radius: ${({ theme }) => theme.radii.md}px;
  padding: 7px 14px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  white-space: nowrap;
  flex-shrink: 0;
  transition:
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.panel3};
    color: ${({ theme }) => theme.colors.textWhite};
  }
`;

export const MenuButton = styled.button`
  display: none;
  align-items: center;
  justify-content: center;
  appearance: none;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel2};
  color: ${({ theme }) => theme.colors.text};
  border-radius: ${({ theme }) => theme.radii.md}px;
  width: 38px;
  height: 38px;
  padding: 0;
  flex-shrink: 0;

  &:hover {
    background: ${({ theme }) => theme.colors.panel3};
  }

  &:active {
    transform: scale(0.96);
  }

  ${({ theme }) => theme.media.tablet} {
    display: inline-flex;
  }
`;

export const TopbarTitle = styled.h1`
  margin: 0;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: ${({ theme }) => theme.fontSizes.xl}px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.colors.textWhite};
  line-height: 1.25;

  ${({ theme }) => theme.media.mobile} {
    font-size: 18px;
  }
`;

export const Eyebrow = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.subtle};
  font-weight: ${({ theme }) => theme.fontWeights.medium};

  ${({ theme }) => theme.media.mobile} {
    display: none;
  }
`;

export const TopbarActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

export const Container = styled.div<{ $hasBottomNav?: boolean }>`
  width: 100%;
  max-width: ${({ theme }) => theme.layout.containerMaxWidth}px;
  margin: 0 auto;
  padding: 24px 24px 40px;
  flex: 1;

  ${({ theme }) => theme.media.tablet} {
    padding-bottom: ${({ $hasBottomNav }) =>
      $hasBottomNav ? 'calc(92px + env(safe-area-inset-bottom, 0px))' : '32px'};
  }

  ${({ theme }) => theme.media.mobile} {
    padding: 14px 14px
      ${({ $hasBottomNav }) =>
        $hasBottomNav ? 'calc(90px + env(safe-area-inset-bottom, 0px))' : '28px'};
  }
`;

export const MobileBottomNav = styled.nav`
  display: none;

  ${({ theme }) => theme.media.tablet} {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    align-items: center;
    gap: 4px;
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 35;
    padding: 6px 8px calc(8px + env(safe-area-inset-bottom, 0px));
    background: rgba(27, 28, 29, 0.94);
    backdrop-filter: blur(22px);
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    user-select: none;
  }
`;

export const BottomNavTab = styled.button<{ $active?: boolean }>`
  appearance: none;
  border: 0;
  background: transparent;
  padding: 2px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  color: ${({ $active, theme }) => ($active ? theme.colors.textWhite : theme.colors.muted)};
  min-height: 48px;
  transition: color ${({ theme }) => theme.transitions.fast};

  &:active {
    transform: scale(0.95);
  }
`;

export const BottomNavPill = styled.span<{ $active?: boolean }>`
  position: relative;
  width: 56px;
  height: 30px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background: ${({ $active, theme }) => ($active ? theme.colors.tonalContainer : 'transparent')};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.tonalContainerText : theme.colors.textSoft};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};
`;

export const BottomNavBadge = styled.span`
  position: absolute;
  top: 2px;
  right: 8px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.primaryContrast};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 10px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
`;

export const BottomNavLabel = styled.span<{ $active?: boolean }>`
  font-size: 11px;
  font-weight: ${({ $active, theme }) =>
    $active ? theme.fontWeights.semibold : theme.fontWeights.medium};
  letter-spacing: 0.01em;
  line-height: 1.1;
`;

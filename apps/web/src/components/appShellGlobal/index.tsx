import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import anistageLogo from '@/assets/anistage-logo.jpg';
import { IconGlobal } from '@/components/iconGlobal';
import { useAuth } from '@/hooks/useAuth';
import { buildPath } from '@/utils/buildPath';
import {
  AvatarCircle,
  BackButton,
  BottomNavBadge,
  BottomNavLabel,
  BottomNavPill,
  BottomNavTab,
  BrandBar,
  BrandButton,
  BrandLogoWrap,
  BrandName,
  CollapseBtn,
  Container,
  CtaWrap,
  Eyebrow,
  HeaderInner,
  Layout,
  LogoutButton,
  Main,
  MenuButton,
  MobileBottomNav,
  MobileCloseBtn,
  MobileOverlay,
  NavItem,
  NavList,
  PrimarySidebarCta,
  ProfileStripBtn,
  ProfileStripRow,
  RecentEmpty,
  RecentHeader,
  RecentList,
  RecentMeta,
  RecentSection,
  RecentStoryBtn,
  RecentThumb,
  Sidebar,
  SidebarFooter,
  StickyHeader,
  TopbarActions,
  TopbarLeft,
  TopbarRow,
  TopbarTitle,
  TopbarTitleGroup,
  UserInfo,
} from './style';
import type { IAppShellGlobalProps } from './types';

export function AppShellGlobal({
  title,
  eyebrow,
  actions,
  headerExtra,
  recentSessions = [],
  activeSessionId,
  hideSidebar = false,
  onBack,
  backLabel = '← Voltar',
  children,
}: IAppShellGlobalProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const isHomeRoute = pathname === buildPath('home');
  const isStudioRoute = pathname.startsWith(buildPath('studio'));
  const isProfileRoute = pathname.startsWith(buildPath('profile'));

  const closeSidebar = () => setSidebarOpen(false);

  const handleLogout = () => {
    closeSidebar();
    signOut();
    navigate(buildPath('login'), { replace: true });
  };

  const recentPlayed = recentSessions.slice(0, 8);
  const isCompact = collapsed && !sidebarOpen;

  return (
    <Layout $alwaysDrawer={hideSidebar} $collapsed={collapsed}>
      {!hideSidebar ? (
        <>
          <MobileOverlay $isOpen={sidebarOpen} onClick={closeSidebar} />
          <Sidebar $isOpen={sidebarOpen} $collapsed={collapsed} aria-label="Barra lateral">
            <BrandBar $compact={isCompact}>
              {!isCompact ? (
                <BrandButton
                  type="button"
                  onClick={() => {
                    navigate(buildPath('home'));
                    closeSidebar();
                  }}
                >
                  <BrandLogoWrap>
                    <img src={anistageLogo} alt="Storyforge" />
                  </BrandLogoWrap>
                  <BrandName>Storyforge</BrandName>
                </BrandButton>
              ) : null}

              <MobileCloseBtn type="button" onClick={closeSidebar} aria-label="Fechar menu">
                <IconGlobal name="x" size={16} />
              </MobileCloseBtn>

              <CollapseBtn
                type="button"
                onClick={() => setCollapsed((prev) => !prev)}
                aria-label={isCompact ? 'Expandir menu lateral' : 'Recolher menu lateral'}
                title={isCompact ? 'Expandir barra lateral' : 'Recolher barra lateral'}
              >
                <IconGlobal name={isCompact ? 'panelLeftOpen' : 'panelLeftClose'} size={16} />
              </CollapseBtn>
            </BrandBar>

            <CtaWrap>
              <PrimarySidebarCta
                type="button"
                $compact={isCompact}
                title="Criar nova história"
                onClick={() => {
                  navigate(buildPath('studio'));
                  closeSidebar();
                }}
              >
                <IconGlobal name="plus" size={16} />
                {!isCompact ? <span>Criar Título</span> : null}
              </PrimarySidebarCta>
            </CtaWrap>

            <NavList aria-label="Menu principal">
              <NavItem to={buildPath('home')} end $compact={isCompact} onClick={closeSidebar} title="Histórias">
                <IconGlobal name="compass" size={16} />
                {!isCompact ? <span>Histórias</span> : null}
              </NavItem>
              <NavItem to={buildPath('studio')} $compact={isCompact} onClick={closeSidebar} title="Estúdio">
                <IconGlobal name="bookMarked" size={16} />
                {!isCompact ? <span>Estúdio</span> : null}
              </NavItem>
              <NavItem to={buildPath('profile')} $compact={isCompact} onClick={closeSidebar} title="Perfil">
                <IconGlobal name="user" size={16} />
                {!isCompact ? <span>Perfil</span> : null}
              </NavItem>
            </NavList>

            <RecentSection>
              {!isCompact ? (
                <RecentHeader>
                  <span>Histórias Recentes</span>
                </RecentHeader>
              ) : null}

              <RecentList>
                {recentPlayed.length === 0 ? (
                  !isCompact ? (
                    <RecentEmpty>
                      Escolha uma história em Descobrir para iniciar sua primeira cena.
                    </RecentEmpty>
                  ) : null
                ) : (
                  recentPlayed.map((sess) => {
                    const selected = activeSessionId === sess.id;
                    return (
                      <RecentStoryBtn
                        key={sess.id}
                        type="button"
                        $selected={selected}
                        $compact={isCompact}
                        title={`${sess.storyTitle} · Turno ${sess.turnCount}`}
                        onClick={() => {
                          navigate(buildPath('play', { sessionId: sess.id }));
                          closeSidebar();
                        }}
                      >
                        <RecentThumb $selected={selected}>
                          <IconGlobal name="bookOpen" size={15} />
                        </RecentThumb>
                        {!isCompact ? (
                          <RecentMeta>
                            <strong>{sess.storyTitle}</strong>
                            <small>
                              Turno {sess.turnCount}
                              {sess.protagonistName ? ` · ${sess.protagonistName}` : ''}
                            </small>
                          </RecentMeta>
                        ) : null}
                      </RecentStoryBtn>
                    );
                  })
                )}
              </RecentList>
            </RecentSection>

            {user ? (
              <SidebarFooter>
                <ProfileStripRow $compact={isCompact}>
                  <ProfileStripBtn
                    type="button"
                    $compact={isCompact}
                    title="Abrir Perfil e Configurações"
                    onClick={() => {
                      navigate(buildPath('profile'));
                      closeSidebar();
                    }}
                  >
                    <AvatarCircle>
                      <IconGlobal name="user" size={15} />
                    </AvatarCircle>
                    {!isCompact ? (
                      <UserInfo>
                        <strong>{user.displayName}</strong>
                        <small>
                          {user.login.includes('@') ? user.login : `@${user.login}`}
                          {user.role === 'admin' ? ' · Admin' : ''}
                        </small>
                      </UserInfo>
                    ) : null}
                  </ProfileStripBtn>
                </ProfileStripRow>

                <LogoutButton
                  type="button"
                  $compact={isCompact}
                  onClick={handleLogout}
                  title="Trocar conta / Sair"
                >
                  <IconGlobal name="logOut" size={13} />
                  {!isCompact ? <span>Trocar conta / Sair</span> : null}
                </LogoutButton>
              </SidebarFooter>
            ) : null}
          </Sidebar>
        </>
      ) : null}

      <Main>
        <StickyHeader>
          <HeaderInner>
            <TopbarRow>
              <TopbarLeft>
                {hideSidebar && onBack ? (
                  <BackButton type="button" onClick={onBack}>
                    {backLabel}
                  </BackButton>
                ) : !hideSidebar ? (
                  <MenuButton
                    type="button"
                    aria-label="Abrir navegação"
                    onClick={() => setSidebarOpen((prev) => !prev)}
                  >
                    <IconGlobal name="menu" size={16} />
                  </MenuButton>
                ) : null}
                <TopbarTitleGroup>
                  <TopbarTitle>{title}</TopbarTitle>
                  {eyebrow ? <Eyebrow>· {eyebrow}</Eyebrow> : null}
                </TopbarTitleGroup>
              </TopbarLeft>
              {actions ? <TopbarActions>{actions}</TopbarActions> : null}
            </TopbarRow>

            {headerExtra}
          </HeaderInner>
        </StickyHeader>

        <Container $hasBottomNav={!hideSidebar}>{children}</Container>
      </Main>

      {!hideSidebar ? (
        <MobileBottomNav aria-label="Navegação inferior">
          <BottomNavTab
            type="button"
            $active={isHomeRoute && !sidebarOpen}
            aria-current={isHomeRoute ? 'page' : undefined}
            onClick={() => {
              closeSidebar();
              navigate(buildPath('home'));
            }}
          >
            <BottomNavPill $active={isHomeRoute && !sidebarOpen}>
              <IconGlobal name="compass" size={18} />
            </BottomNavPill>
            <BottomNavLabel $active={isHomeRoute && !sidebarOpen}>Histórias</BottomNavLabel>
          </BottomNavTab>

          <BottomNavTab
            type="button"
            $active={isStudioRoute && !sidebarOpen}
            aria-current={isStudioRoute ? 'page' : undefined}
            onClick={() => {
              closeSidebar();
              navigate(buildPath('studio'));
            }}
          >
            <BottomNavPill $active={isStudioRoute && !sidebarOpen}>
              <IconGlobal name="bookMarked" size={18} />
            </BottomNavPill>
            <BottomNavLabel $active={isStudioRoute && !sidebarOpen}>Estúdio</BottomNavLabel>
          </BottomNavTab>

          <BottomNavTab
            type="button"
            $active={sidebarOpen}
            onClick={() => setSidebarOpen((prev) => !prev)}
          >
            <BottomNavPill $active={sidebarOpen}>
              <IconGlobal name="bookOpen" size={18} />
              {recentPlayed.length > 0 ? (
                <BottomNavBadge>{recentPlayed.length}</BottomNavBadge>
              ) : null}
            </BottomNavPill>
            <BottomNavLabel $active={sidebarOpen}>Recentes</BottomNavLabel>
          </BottomNavTab>

          <BottomNavTab
            type="button"
            $active={isProfileRoute && !sidebarOpen}
            aria-current={isProfileRoute ? 'page' : undefined}
            onClick={() => {
              closeSidebar();
              navigate(buildPath('profile'));
            }}
          >
            <BottomNavPill $active={isProfileRoute && !sidebarOpen}>
              <IconGlobal name="user" size={18} />
            </BottomNavPill>
            <BottomNavLabel $active={isProfileRoute && !sidebarOpen}>Perfil</BottomNavLabel>
          </BottomNavTab>
        </MobileBottomNav>
      ) : null}
    </Layout>
  );
}

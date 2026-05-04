import { Layout } from 'antd';
import styled from 'styled-components';

export const SideContainer = styled(Layout.Sider)`
  .ant-menu.ant-menu-root {
    height: unset !important;
  }
  .ant-menu-item,
  .ant-menu-submenu-title {
    font-weight: 600;
    color: #6c727f;
    margin: 0px;
    width: 100%;
    height: 64px;
    border-radius: 0px;
    &:hover {
      color: #34306ad7 !important;
    }
    &:active {
      background: #fffaf4 !important;
    }
  }
  .ant-menu-item-selected {
    background-color: #fffaf4 !important;
    font-weight: 700;
    color: #ff8100 !important;
  }
  .ant-menu-submenu-selected .ant-menu-submenu-title {
    background-color: #fffaf4 !important;
    font-weight: 700;
    color: #ff8100 !important;
    &::before {
      content: '';
      width: 4px;
      height: 100%;
      position: absolute;
      left: 0px;
      top: 0px;
      background-color: #ff8736;
    }
  }

  /* .ant-menu-item-selected:not(.ant-menu-item-only-child) {
    &::before {
      content: '';
      width: 4px;
      height: 100%;
      position: absolute;
      left: 0px;
      top: 0px;
      background-color: #ff8736;
    }
  } */

  .ant-menu-item-only-child {
    height: 48px !important;
  }

  .button-collapse {
    display: inline-flex;
    position: absolute;
    right: -1rem;
    top: 4rem;
    z-index: 30;
    justify-content: center;
    align-items: center;
    border-radius: 9999px;
    border-width: 1px;
    border-color: #f6f6f6;
    width: 2rem;
    height: 2rem;
    background-color: #ffffff;
    box-shadow: 0px 0px 10px 0px #0a007a1a;
    visibility: hidden;
    opacity: 0;
    transition: all 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
  }

  &:hover .button-collapse {
    opacity: 1;
    visibility: visible;
  }

  .logo {
    visibility: hidden;
    opacity: 0;
    transition: all 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
  }

  .logo.show {
    opacity: 1;
    visibility: visible;
  }
`;

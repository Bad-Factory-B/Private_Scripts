// ==UserScript==
// @name         Manatoki / Newtoki Layout Cleaner
// @namespace    https://tampermonkey.net/
// @version      1.0.0
// @description  레이아웃 정리 및 다크모드 색상 수정.
// @match        *://newtoki*.org/*
// @match        *://*/*webtoon*
// @match        *://*/*manhwa*
// @match        *://*/*novel*
// @match        *://*/*favorites*
// @updateURL    https://raw.githubusercontent.com/Bad-Factory/Private_Scripts/main/Manatoki_-_Newtoki_Layout_Cleaner.js
// @downloadURL  https://raw.githubusercontent.com/Bad-Factory/Private_Scripts/main/Manatoki_-_Newtoki_Layout_Cleaner.js
// @grant        GM_addStyle
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  const TARGET_MOBILE_LABELS = new Set(['메인', '애니', '다시보기', '게임', '커뮤니티']);
  const TARGET_SIDEBAR_SECTIONS = new Set(['커뮤니티', '게임']);
  const TARGET_NAV13_LABELS = new Set([
    '애니',
    '다시보기',
    '게임',
    '커뮤니티',
    '추천사이트',
    '광고문의',
  ]);

  const CONTAINER_MAX_WIDTH = 960;
  const SIDEBAR_MAX_WIDTH = 320;

  const css = `
    /* 0. 배경색 기본값 #ffffff, 우측 넘침 차단 및 최대폭 960px 제한 */
    html,
    body {
      background: #ffffff !important;
      max-width: 100% !important;
      overflow-x: clip !important;
      box-sizing: border-box !important;
    }

    #thema_wrapper,
    .wrapper,
    .content-wrapper,
    .content,
    .at-content,
    .board-list,
    .list-wrap,
    #webtoon-list {
      max-width: 100% !important;
      overflow-x: clip !important;
      box-sizing: border-box !important;
    }

    body.layout-boxed > .wrapper,
    #thema_wrapper.layout-boxed > .wrapper,
    .layout-boxed > .wrapper,
    .content-wrapper > .content {
      max-width: 960px !important;
      width: 100% !important;
      margin-left: auto !important;
      margin-right: auto !important;
    }

    .no-responsive .wrapper,
    .no-responsive .main-header {
      min-width: 960px !important;
    }

    /* sticky-wrapper 상시 고정 해제 */
    .sticky-wrapper,
    .sticky-wrapper.is-sticky,
    .sticky-wrapper > :first-child,
    .sticky-wrapper.is-sticky > :first-child,
    header.main-header,
    header.main-header.is-sticky {
      position: static !important;
      top: auto !important;
      bottom: auto !important;
      left: auto !important;
      right: auto !important;
      width: 100% !important;
      max-width: 100% !important;
      height: auto !important;
      float: none !important;
      transform: none !important;
      -webkit-transform: none !important;
      z-index: auto !important;
    }

    /* 뷰어 플로팅 네비게이션 및 헤더/네비게이션 바 제거 */
    .theme-viewer-floating-nav,
    .theme-viewer-side-pinned.theme-viewer-controls-off .theme-viewer-floating-nav,
    .theme-viewer-head,
    .theme-viewer-nav {
      display: none !important;
      visibility: hidden !important;
      pointer-events: none !important;
    }

    /* div.view-comment.font-18.en 가로폭 확장 */
    body #viewcomment,
    body .theme-viewer-wrap #viewcomment {
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }

    body .view-comment.font-18.en,
    body #viewcomment .view-comment.font-18.en {
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      gap: 6px 10px !important;
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      box-sizing: border-box !important;
    }

    /* control-sidebar 열림/닫힘 애니메이션 제거 및 화면 탈출 방지 */
    .control-sidebar,
    .control-sidebar *,
    .control-sidebar-bg,
    .control-sidebar-content,
    .control-sidebar-content-sticky-wrapper,
    .control-sidebar .sticky-wrapper {
      transition: none !important;
      -webkit-transition: none !important;
      animation: none !important;
      -webkit-animation: none !important;
      transform: none !important;
      -webkit-transform: none !important;
    }

    .control-sidebar:not(.control-sidebar-open) {
      display: none !important;
      visibility: hidden !important;
      right: 0 !important;
      left: auto !important;
    }

    .control-sidebar-bg {
      display: none !important;
    }

    body.control-sidebar-open .control-sidebar,
    body.control-sidebar-open .control-sidebar.control-sidebar-open,
    .control-sidebar.control-sidebar-open {
      display: block !important;
      visibility: visible !important;
      position: fixed !important;
      top: 0 !important;
      right: 0 !important;
      bottom: 0 !important;
      left: auto !important;
      width: var(--tm-sidebar-width, 320px) !important;
      max-width: 100vw !important;
      height: 100vh !important;
      margin: 0 !important;
      padding: 0 !important;
      z-index: 1060 !important;
      box-sizing: border-box !important;
    }

    body.control-sidebar-open .control-sidebar .sticky-wrapper,
    body.control-sidebar-open .control-sidebar .control-sidebar-content-sticky-wrapper,
    .control-sidebar-open .sticky-wrapper {
      position: static !important;
      width: 100% !important;
      max-width: 100% !important;
      height: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      float: none !important;
      box-sizing: border-box !important;
    }

    body.control-sidebar-open .control-sidebar .control-sidebar-content,
    .control-sidebar-open .control-sidebar-content {
      position: relative !important;
      top: 0 !important;
      right: 0 !important;
      bottom: 0 !important;
      left: 0 !important;
      width: 100% !important;
      max-width: 100% !important;
      height: 100% !important;
      max-height: 100vh !important;
      margin: 0 !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      z-index: 1060 !important;
      box-sizing: border-box !important;
    }

    .control-sidebar-content,
    .control-sidebar-content .theme-quick-menu,
    .control-sidebar-content .theme-quick-login-box,
    .control-sidebar-content .theme-quick-section,
    .control-sidebar-content .theme-quick-link-grid {
      max-width: 100% !important;
      min-width: 0 !important;
      box-sizing: border-box !important;
    }

    /* go-btn을 1100px 최대폭 기준 안쪽에 배치 */
    .at-go {
      position: fixed !important;
      left: 50% !important;
      right: auto !important;
      bottom: 16px !important;
      transform: translateX(-50%) !important;
      width: min(1100px, 100%) !important;
      max-width: 1100px !important;
      pointer-events: none !important;
      box-sizing: border-box !important;
      z-index: 1040 !important;
    }
    .at-go .go-btn {
      position: static !important;
      margin-left: auto !important;
      margin-right: 16px !important;
      width: fit-content !important;
      max-width: 100% !important;
      pointer-events: auto !important;
    }

    /* navbar-nav nav-13 대상 항목 숨김 */
    .navbar-nav.nav-13 > li.theme-anime-menu,
    .navbar-nav.nav-13 > li.theme-replay-menu,
    .navbar-nav.nav-13 > li.theme-game-menu,
    .navbar-nav.nav-13 > li.theme-community-menu,
    .navbar-nav.nav-13 > li.theme-recommended-sites-menu,
    .navbar-nav.nav-13 > li.theme-ad-inquiry-menu {
      display: none !important;
    }

    /* list-tsearch 접기/펼치기 토글 버튼 */
    .tm-tsearch-toggle {
      display: flex !important;
      align-items: center;
      justify-content: space-between;
      width: 100% !important;
      padding: 8px 12px !important;
      margin: 0 0 8px 0 !important;
      border: 1px solid #d0d7de !important;
      border-radius: 6px !important;
      background: #f6f8fa !important;
      color: #222 !important;
      font-size: 13px !important;
      font-weight: 600 !important;
      cursor: pointer !important;
      touch-action: manipulation;
      box-sizing: border-box !important;
    }
    .tm-tsearch-toggle:hover {
      background: #eef2f6 !important;
    }

    /* 검색 박스 기본 접힘 상태 */
    .list-tsearch[data-tm-collapsed="true"] > form {
      display: none !important;
    }
    .list-tsearch:not([data-tm-collapsed="true"]) > form {
      display: block !important;
    }

    /* 검색 박스 폭 고정 및 줄바꿈 허용 */
    .list-tsearch,
    .list-tsearch form,
    .list-tsearch table,
    .list-tsearch table.table-responsive {
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
    .list-tsearch table,
    .list-tsearch tbody,
    .list-tsearch tr {
      display: block !important;
      width: 100% !important;
      max-width: 100% !important;
    }
    .list-tsearch tr {
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: flex-start !important;
      width: 100% !important;
    }
    .list-tsearch th,
    .list-tsearch td {
      display: block !important;
      width: auto !important;
      max-width: 100% !important;
      min-width: 0 !important;
      box-sizing: border-box !important;
      word-break: keep-all;
      overflow-wrap: anywhere;
    }
    .list-tsearch th {
      flex: 0 0 64px !important;
      width: 64px !important;
      padding-right: 8px !important;
    }
    .list-tsearch td {
      flex: 1 1 0 !important;
      width: auto !important;
    }
    .list-tsearch td.hidden-xs[rowspan] {
      display: none !important;
    }
    .list-tsearch tr.visible-xs {
      flex: 0 0 100% !important;
      width: 100% !important;
    }
    .list-tsearch tr.visible-xs > td {
      flex: 1 1 100% !important;
      width: 100% !important;
    }
    .list-tsearch td .btn {
      margin-bottom: 3px;
      white-space: nowrap;
    }
    .list-tsearch input.form-control {
      display: block !important;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }

    /* 데스크톱(768px 이상)에서는 기존 rowspan 검색 버튼 복원 */
    @media (min-width: 768px) {
      .list-tsearch table,
      .list-tsearch tbody {
        display: table !important;
        table-layout: fixed !important;
      }
      .list-tsearch tr {
        display: table-row !important;
      }
      .list-tsearch th,
      .list-tsearch td {
        display: table-cell !important;
      }
      .list-tsearch th {
        width: 64px !important;
      }
      .list-tsearch td.hidden-xs[rowspan] {
        display: table-cell !important;
        width: 64px !important;
      }
      .list-tsearch tr.visible-xs {
        display: none !important;
      }
    }

    /* 1. 배너 그리드 제거 */
    section#main-banner-view.thema-home-banner-grid,
    .theme-update-banners:has(> section#main-banner-view.thema-home-banner-grid) {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
      overflow: hidden !important;
    }

    /* 2. navbar-custom-menu 내 랜덤추천, hidden-xs 숨김 */
    .navbar-custom-menu li.hidden-xs,
    .navbar-custom-menu a[href*="random.php"] {
      display: none !important;
    }

    /* 3. 만화/웹툰 목록 3열화 */
    body .list-wrap ul.list,
    body #webtoon-list-all.list,
    body .theme-manhwa-list ul.list {
      display: grid !important;
      grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
      gap: 12px !important;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
      padding: 0 !important;
      margin: 0 !important;
      align-items: start !important;
    }
    body .list-wrap ul.list::before,
    body .list-wrap ul.list::after,
    body #webtoon-list-all.list::before,
    body #webtoon-list-all.list::after {
      display: none !important;
      content: none !important;
    }
    body .list-wrap ul.list > li,
    body #webtoon-list-all.list > li {
      float: none !important;
      width: 100% !important;
      min-width: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      list-style: none !important;
    }
    body .list-wrap ul.list > li .list-row,
    body .list-wrap ul.list > li .list-item,
    body .list-wrap ul.list > li .imgframe {
      width: 100% !important;
      float: none !important;
    }
    body .list-wrap ul.list > li .img-wrap {
      position: relative !important;
      width: 100% !important;
      height: 0 !important;
      padding-bottom: 133.33% !important;
      overflow: hidden !important;
    }
    body .list-wrap ul.list > li .img-item {
      position: absolute !important;
      inset: 0 !important;
      width: 100% !important;
      height: 100% !important;
    }
    body .list-wrap ul.list > li .img-item > a,
    body .list-wrap ul.list > li img.theme-thumb-img {
      display: block !important;
      width: 100% !important;
      height: 100% !important;
      max-width: none !important;
      min-height: 0 !important;
      object-fit: cover !important;
    }

    /* 4. .post-wrap 1행(100%) 구조 */
    body .theme-update-webzine .post-wrap,
    body .post-wrap {
      display: flex !important;
      flex-direction: column !important;
      gap: 8px !important;
      margin-right: 0 !important;
      margin-bottom: 0 !important;
    }
    body .theme-update-webzine .post-wrap > .post-row,
    body .post-wrap > .post-row,
    body.responsive .theme-update-webzine .post-row {
      float: none !important;
      width: 100% !important;
      max-width: 100% !important;
    }
    body .theme-update-webzine .post-wrap > .clearfix,
    body .post-wrap > .clearfix {
      display: none !important;
    }

    /* 5. 다크모드 남색 톤 -> 눈이 편한 중립 다크 그레이 (theme-layout-v2 + 뷰어/리모컨/댓글/모달 전체 오버라이드) */
    html.theme-dark,
    html.theme-dark body,
    body.theme-dark {
      background: #141417 !important;
      background-color: #141417 !important;
      background-image: none !important;
      color: #e4e4e7 !important;
      color-scheme: dark !important;
    }

    /* 뷰어 리모컨 및 설정 패널 다크모드 색상 미스매치 수정 */
    html.theme-dark .theme-viewer-remote,
    body.theme-dark .theme-viewer-remote {
      background: rgba(24, 24, 27, 0.96) !important;
      background-color: rgba(24, 24, 27, 0.96) !important;
      border-color: rgba(255, 255, 255, 0.16) !important;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55) !important;
    }

    html.theme-dark .theme-viewer-remote a,
    html.theme-dark .theme-viewer-remote button,
    html.theme-dark .theme-viewer-remote span,
    body.theme-dark .theme-viewer-remote a,
    body.theme-dark .theme-viewer-remote button,
    body.theme-dark .theme-viewer-remote span {
      background: #222327 !important;
      background-color: #222327 !important;
      border-color: #3a3c42 !important;
      color: #e4e4e7 !important;
    }

    html.theme-dark .theme-viewer-remote a:hover,
    html.theme-dark .theme-viewer-remote button:hover,
    body.theme-dark .theme-viewer-remote a:hover,
    body.theme-dark .theme-viewer-remote button:hover {
      background: #34363c !important;
      background-color: #34363c !important;
      border-color: #565963 !important;
      color: #ffffff !important;
    }

    html.theme-dark .theme-viewer-remote span,
    body.theme-dark .theme-viewer-remote span {
      background: #1a1b1e !important;
      background-color: #1a1b1e !important;
      border-color: #2c2e33 !important;
      color: #6b7280 !important;
    }

    html.theme-dark .theme-viewer-remote button.active,
    body.theme-dark .theme-viewer-remote button.active {
      background: #3f3f46 !important;
      background-color: #3f3f46 !important;
      border-color: #686873 !important;
      color: #ffffff !important;
    }

    html.theme-dark .theme-viewer-settings-panel,
    body.theme-dark .theme-viewer-settings-panel {
      background: #1f2024 !important;
      background-color: #1f2024 !important;
      border-color: #3a3c42 !important;
      color: #e4e4e7 !important;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.65) !important;
    }

    html.theme-dark .theme-viewer-set-label,
    body.theme-dark .theme-viewer-set-label {
      color: #d4d4d8 !important;
    }

    html.theme-dark .theme-viewer-set-tabs button,
    body.theme-dark .theme-viewer-set-tabs button {
      background: #27282d !important;
      background-color: #27282d !important;
      border-color: #3d3f46 !important;
      color: #e4e4e7 !important;
    }

    html.theme-dark .theme-viewer-set-tabs button:hover,
    body.theme-dark .theme-viewer-set-tabs button:hover {
      background: #32343b !important;
      background-color: #32343b !important;
      border-color: #525560 !important;
      color: #ffffff !important;
    }

    html.theme-dark .theme-viewer-set-tabs button.active,
    body.theme-dark .theme-viewer-set-tabs button.active {
      background: #3f3f46 !important;
      background-color: #3f3f46 !important;
      border-color: #686873 !important;
      color: #ffffff !important;
    }

    html.theme-dark .theme-viewer-set-hint,
    body.theme-dark .theme-viewer-set-hint {
      color: #9ca3af !important;
    }

    /* 로그인/회원가입 모달 다크모드 보정 */
    html.theme-dark dialog.auth-modal,
    body.theme-dark dialog.auth-modal {
      background: transparent !important;
      color: #e4e4e7 !important;
    }
    html.theme-dark .auth-card,
    body.theme-dark .auth-card {
      background: #1c1d21 !important;
      border-color: #35373d !important;
      color: #e4e4e7 !important;
      box-shadow: 0 18px 48px rgba(0, 0, 0, 0.7) !important;
    }
    html.theme-dark .auth-field input,
    body.theme-dark .auth-field input {
      background: #141417 !important;
      border-color: #3a3c42 !important;
      color: #f4f4f5 !important;
    }
    html.theme-dark .auth-secondary,
    body.theme-dark .auth-secondary {
      background: #27282d !important;
      border-color: #3f4148 !important;
      color: #e4e4e7 !important;
    }

    html.theme-dark .theme-update-wrap,
    body.theme-dark .theme-update-wrap,
    html.theme-dark .theme-update-wrap > div,
    body.theme-dark .theme-update-wrap > div,
    html.theme-dark .theme-update-section,
    body.theme-dark .theme-update-section,
    html.theme-dark .theme-update-body,
    body.theme-dark .theme-update-body,
    html.theme-dark .theme-update-list,
    body.theme-dark .theme-update-list,
    html.theme-dark .theme-update-banners,
    body.theme-dark .theme-update-banners {
      background: #18181b !important;
      background-color: #18181b !important;
      background-image: none !important;
      border-color: #2c2d32 !important;
      color: #e4e4e7 !important;
    }

    html.theme-dark .theme-update-header,
    body.theme-dark .theme-update-header,
    html.theme-dark .theme-update-heading,
    body.theme-dark .theme-update-heading,
    html.theme-dark .theme-update-more,
    body.theme-dark .theme-update-more {
      background: #202124 !important;
      background-color: #202124 !important;
      background-image: none !important;
      border-color: #32343a !important;
      color: #f4f4f5 !important;
    }

    html.theme-dark .theme-viewer-wrap,
    body.theme-dark .theme-viewer-wrap,
    html.theme-dark .theme-viewer-images,
    body.theme-dark .theme-viewer-images,
    html.theme-dark #viewcomment,
    body.theme-dark #viewcomment,
    html.theme-dark #bo_vc.comment-media,
    body.theme-dark #bo_vc.comment-media {
      background: #18181b !important;
      background-color: #18181b !important;
      background-image: none !important;
      border-color: #2c2d32 !important;
      color: #e4e4e7 !important;
    }

    html.theme-dark .view-comment,
    body.theme-dark .view-comment,
    html.theme-dark .comment-media .media,
    body.theme-dark .comment-media .media,
    html.theme-dark #viewcomment .well,
    body.theme-dark #viewcomment .well,
    html.theme-dark .well,
    body.theme-dark .well {
      background: #222327 !important;
      background-color: #18181b !important;
      background-image: none !important;
      border-color: #35373d !important;
      color: #e4e4e7 !important;
      box-shadow: none !important;
    }

    html.theme-dark .theme-viewer-image,
    body.theme-dark .theme-viewer-image,
    html.theme-dark .comment-media .media-object,
    body.theme-dark .comment-media .media-object {
      background: #141417 !important;
      background-color: #141417 !important;
      border-color: #2c2d32 !important;
      color: #a1a1aa !important;
    }

    html.theme-dark #thema_wrapper,
    body.theme-dark #thema_wrapper,
    html.theme-dark .wrapper,
    body.theme-dark .wrapper,
    html.theme-dark .content-wrapper,
    body.theme-dark .content-wrapper,
    html.theme-dark .content,
    body.theme-dark .content,
    html.theme-dark .at-container,
    body.theme-dark .at-container,
    html.theme-dark .at-content,
    body.theme-dark .at-content,
    html.theme-dark .theme-list-page,
    body.theme-dark .theme-list-page,
    html.theme-dark .theme-detail-page,
    body.theme-dark .theme-detail-page,
    html.theme-dark .theme-board-page,
    body.theme-dark .theme-board-page,
    html.theme-dark .theme-bookmark-page,
    body.theme-dark .theme-bookmark-page,
    html.theme-dark .list-tsearch,
    body.theme-dark .list-tsearch,
    html.theme-dark .serial-list .list-body li,
    body.theme-dark .serial-list .list-body li,
    html.theme-dark .wr-none,
    body.theme-dark .wr-none,
    html.theme-dark .theme-board-table,
    body.theme-dark .theme-board-table,
    html.theme-dark .theme-board-table td,
    body.theme-dark .theme-board-table td,
    html.theme-dark .theme-board-empty,
    body.theme-dark .theme-board-empty,
    html.theme-dark .theme-board-download-log,
    body.theme-dark .theme-board-download-log,
    html.theme-dark .theme-board-download-log-table td,
    body.theme-dark .theme-board-download-log-table td,
    html.theme-dark .theme-board-attachments,
    body.theme-dark .theme-board-attachments,
    html.theme-dark .theme-board-attach-item,
    body.theme-dark .theme-board-attach-item,
    html.theme-dark .theme-attach-preview-body,
    body.theme-dark .theme-attach-preview-body,
    html.theme-dark .theme-attach-preview-foot,
    body.theme-dark .theme-attach-preview-foot,
    html.theme-dark .theme-board-sidebar .miso-outlogin,
    body.theme-dark .theme-board-sidebar .miso-outlogin,
    html.theme-dark .theme-board-sidebar .side-section,
    body.theme-dark .theme-board-sidebar .side-section,
    html.theme-dark .theme-bookmark-overview,
    body.theme-dark .theme-bookmark-overview,
    html.theme-dark .theme-bookmark-tabs,
    body.theme-dark .theme-bookmark-tabs,
    html.theme-dark .theme-bookmark-sort,
    body.theme-dark .theme-bookmark-sort,
    html.theme-dark .theme-bookmark-list,
    body.theme-dark .theme-bookmark-list,
    html.theme-dark .theme-bookmark-empty,
    body.theme-dark .theme-bookmark-empty,
    html.theme-dark .theme-bookmark-list .list-item,
    body.theme-dark .theme-bookmark-list .list-item {
      background: #18181b !important;
      background-color: #18181b !important;
      background-image: none !important;
      border-color: #2c2d32 !important;
      color: #e4e4e7 !important;
    }

    html.theme-dark .list-tsearch .btn-primary,
    body.theme-dark .list-tsearch .btn-primary {
      background: #3f3f46 !important;
      background-color: #3f3f46 !important;
      border-color: #52525b !important;
      color: #ffffff !important;
    }
    html.theme-dark .list-tsearch .btn-primary:hover,
    html.theme-dark .list-tsearch .btn-primary:focus,
    body.theme-dark .list-tsearch .btn-primary:hover,
    body.theme-dark .list-tsearch .btn-primary:focus {
      background: #4e4e57 !important;
      background-color: #4e4e57 !important;
      border-color: #686873 !important;
      color: #ffffff !important;
    }

    html.theme-dark .main-header,
    body.theme-dark .main-header,
    html.theme-dark .main-header .navbar,
    body.theme-dark .main-header .navbar,
    html.theme-dark .main-header .logo,
    body.theme-dark .main-header .logo,
    html.theme-dark .at-navbar,
    body.theme-dark .at-navbar,
    html.theme-dark #main-menu-view .theme-booktoki-panel-heading,
    body.theme-dark #main-menu-view .theme-booktoki-panel-heading,
    html.theme-dark .m-menu,
    body.theme-dark .m-menu,
    html.theme-dark .theme-mobile-menu,
    body.theme-dark .theme-mobile-menu,
    html.theme-dark .theme-mobile-sub,
    body.theme-dark .theme-mobile-sub {
      background: #202124 !important;
      background-color: #202124 !important;
      border-color: #32343a !important;
      color: #e4e4e7 !important;
    }

    /* 모바일 메뉴 ul/li/hover 남색 미스매치 통일 */
    html.theme-dark .theme-mobile-menu,
    html.theme-dark .theme-mobile-menu .m-wrap,
    html.theme-dark .theme-mobile-menu .m-table,
    html.theme-dark .theme-mobile-menu .m-list,
    html.theme-dark .theme-mobile-menu .m-nav,
    html.theme-dark .theme-mobile-menu .m-nav > ul,
    html.theme-dark .theme-mobile-menu .m-nav-sub > ul,
    html.theme-dark .theme-mobile-sub ul,
    body.theme-dark .theme-mobile-menu,
    body.theme-dark .theme-mobile-menu .m-wrap,
    body.theme-dark .theme-mobile-menu .m-table,
    body.theme-dark .theme-mobile-menu .m-list,
    body.theme-dark .theme-mobile-menu .m-nav,
    body.theme-dark .theme-mobile-menu .m-nav > ul,
    body.theme-dark .theme-mobile-menu .m-nav-sub > ul,
    body.theme-dark .theme-mobile-sub ul {
      background: #18181b !important;
      background-color: #18181b !important;
      border-color: #2c2d32 !important;
    }

    html.theme-dark .theme-mobile-menu .theme-mobile-sub,
    html.theme-dark .theme-mobile-menu .m-nav-sub,
    html.theme-dark .theme-mobile-menu .m-nav-sub ul,
    body.theme-dark .theme-mobile-menu .theme-mobile-sub,
    body.theme-dark .theme-mobile-menu .m-nav-sub,
    body.theme-dark .theme-mobile-menu .m-nav-sub ul {
      background: #202124 !important;
      background-color: #202124 !important;
      border-color: #32343a !important;
    }

    html.theme-dark .theme-mobile-menu .m-nav > ul > li.active > a,
    html.theme-dark .theme-mobile-menu .m-nav > ul > li > a:hover,
    html.theme-dark .theme-mobile-menu .m-nav-sub ul li.sub-on a,
    html.theme-dark .theme-mobile-menu .m-nav-sub ul li a:hover,
    html.theme-dark .theme-mobile-sub li.sub-on > a,
    html.theme-dark .theme-mobile-sub li > a:hover,
    body.theme-dark .theme-mobile-menu .m-nav > ul > li.active > a,
    body.theme-dark .theme-mobile-menu .m-nav > ul > li > a:hover,
    body.theme-dark .theme-mobile-menu .m-nav-sub ul li.sub-on a,
    body.theme-dark .theme-mobile-menu .m-nav-sub ul li a:hover,
    body.theme-dark .theme-mobile-sub li.sub-on > a,
    body.theme-dark .theme-mobile-sub li > a:hover {
      background: #2c2e33 !important;
      background-color: #2c2e33 !important;
      border-color: #464952 !important;
      color: #ffffff !important;
    }

    html.theme-dark .theme-mobile-menu .m-nav > ul > li > a,
    html.theme-dark .theme-mobile-menu .m-nav-sub ul li a,
    html.theme-dark .theme-mobile-sub li > a,
    body.theme-dark .theme-mobile-menu .m-nav > ul > li > a,
    body.theme-dark .theme-mobile-menu .m-nav-sub ul li a,
    body.theme-dark .theme-mobile-sub li > a {
      background: transparent !important;
      color: #d4d4d8 !important;
    }

    /* 데스크톱 네비게이션/드롭다운/헤더 버튼 */
    html.theme-dark .at-navbar .nav.navbar-nav > li > a,
    body.theme-dark .at-navbar .nav.navbar-nav > li > a {
      background: transparent !important;
      border-color: #32343a !important;
      color: #e4e4e7 !important;
    }
    html.theme-dark .at-navbar .nav.navbar-nav > li.open > a,
    html.theme-dark .at-navbar .nav.navbar-nav > li.active > a,
    html.theme-dark .at-navbar .nav.navbar-nav > li > a:hover,
    html.theme-dark .at-navbar .nav.navbar-nav > li > a:focus,
    html.theme-dark .at-navbar .dropdown-menu a:hover,
    html.theme-dark .at-navbar .dropdown-menu a:focus,
    html.theme-dark .navbar-custom-menu .navbar-nav > li > a:hover,
    html.theme-dark .navbar-custom-menu .navbar-nav > li.open > a,
    body.theme-dark .at-navbar .nav.navbar-nav > li.open > a,
    body.theme-dark .at-navbar .nav.navbar-nav > li.active > a,
    body.theme-dark .at-navbar .nav.navbar-nav > li > a:hover,
    body.theme-dark .at-navbar .nav.navbar-nav > li > a:focus,
    body.theme-dark .at-navbar .dropdown-menu a:hover,
    body.theme-dark .at-navbar .dropdown-menu a:focus,
    body.theme-dark .navbar-custom-menu .navbar-nav > li > a:hover,
    body.theme-dark .navbar-custom-menu .navbar-nav > li.open > a {
      background: #2c2e33 !important;
      background-color: #2c2e33 !important;
      color: #ffffff !important;
    }
    html.theme-dark .at-navbar .dropdown-menu,
    html.theme-dark .at-navbar .dropdown-menu-head,
    html.theme-dark .at-navbar .dropdown-menu ul,
    body.theme-dark .at-navbar .dropdown-menu,
    body.theme-dark .at-navbar .dropdown-menu-head,
    body.theme-dark .at-navbar .dropdown-menu ul {
      background: #222327 !important;
      background-color: #18181b !important;
      border-color: #3a3c42 !important;
    }
    html.theme-dark .navbar-custom-menu .navbar-nav > li > a,
    body.theme-dark .navbar-custom-menu .navbar-nav > li > a {
      background: #202124 !important;
      background-color: #202124 !important;
      color: #f4f4f5 !important;
      border-color: #3a3c42 !important;
    }
    html.theme-dark .navbar-custom-menu .theme-header-auth > a,
    html.theme-dark .navbar-custom-menu .theme-header-mode > button,
    body.theme-dark .navbar-custom-menu .theme-header-auth > a,
    body.theme-dark .navbar-custom-menu .theme-header-mode > button {
      background: #27272a !important;
      background-color: #27272a !important;
      border-color: #3f3f46 !important;
      color: #facc15 !important;
      box-shadow: none !important;
    }
    html.theme-dark .navbar-custom-menu .theme-header-auth > a:hover,
    html.theme-dark .navbar-custom-menu .theme-header-mode > button:hover,
    body.theme-dark .navbar-custom-menu .theme-header-auth > a:hover,
    body.theme-dark .navbar-custom-menu .theme-header-mode > button:hover {
      background: #323338 !important;
      background-color: #323338 !important;
      border-color: #52525b !important;
      color: #fde68a !important;
    }

    /* 사이드바 / 퀵메뉴 / 카드 / 패널 */
    html.theme-dark .control-sidebar,
    html.theme-dark .control-sidebar-bg,
    html.theme-dark .control-sidebar-content,
    html.theme-dark .control-sidebar .theme-quick-menu,
    body.theme-dark .control-sidebar,
    body.theme-dark .control-sidebar-bg,
    body.theme-dark .control-sidebar-content,
    body.theme-dark .control-sidebar .theme-quick-menu {
      background: #1f1f23 !important;
      background-color: #1f1f23 !important;
      border-color: #35353c !important;
      color: #e4e4e7 !important;
    }

    html.theme-dark .box,
    html.theme-dark .panel,
    html.theme-dark .list-group-item,
    html.theme-dark .theme-card,
    html.theme-dark .theme-post-card,
    html.theme-dark .theme-board-list,
    html.theme-dark .theme-detail-card,
    html.theme-dark .theme-detail-info,
    html.theme-dark .theme-mypage-card,
    html.theme-dark .theme-mypage-empty,
    html.theme-dark .page-title,
    html.theme-dark .theme-quick-user,
    html.theme-dark .theme-quick-login-box,
    html.theme-dark .theme-quick-link-grid a,
    html.theme-dark .theme-quick-close a,
    html.theme-dark .serial-list .div-head,
    html.theme-dark .theme-board-table th,
    html.theme-dark .theme-board-view-title,
    html.theme-dark .theme-board-download-log-head,
    html.theme-dark .theme-board-download-log-table th,
    html.theme-dark .theme-board-attach-head,
    html.theme-dark .theme-board-attach-bulk,
    html.theme-dark .theme-board-attach-foot,
    html.theme-dark .theme-board-comment-form,
    html.theme-dark .theme-comment-inline-form,
    html.theme-dark .theme-board-sidebar .outlogin-head,
    html.theme-dark .theme-board-sidebar .side-section-head,
    html.theme-dark .theme-bookmark-list .list-head,
    body.theme-dark .box,
    body.theme-dark .panel,
    body.theme-dark .list-group-item,
    body.theme-dark .theme-card,
    body.theme-dark .theme-post-card,
    body.theme-dark .theme-board-list,
    body.theme-dark .theme-detail-card,
    body.theme-dark .theme-detail-info,
    body.theme-dark .theme-mypage-card,
    body.theme-dark .theme-mypage-empty,
    body.theme-dark .page-title,
    body.theme-dark .theme-quick-user,
    body.theme-dark .theme-quick-login-box,
    body.theme-dark .theme-quick-link-grid a,
    body.theme-dark .theme-quick-close a,
    body.theme-dark .serial-list .div-head,
    body.theme-dark .theme-board-table th,
    body.theme-dark .theme-board-view-title,
    body.theme-dark .theme-board-download-log-head,
    body.theme-dark .theme-board-download-log-table th,
    body.theme-dark .theme-board-attach-head,
    body.theme-dark .theme-board-attach-bulk,
    body.theme-dark .theme-board-attach-foot,
    body.theme-dark .theme-board-comment-form,
    body.theme-dark .theme-comment-inline-form,
    body.theme-dark .theme-board-sidebar .outlogin-head,
    body.theme-dark .theme-board-sidebar .side-section-head,
    body.theme-dark .theme-bookmark-list .list-head {
      background: #222327 !important;
      background-color: #18181b !important;
      border-color: #35373d !important;
      color: #e4e4e7 !important;
    }

    /* 입력폼/썸네일/아바타 */
    html.theme-dark .list-tsearch .form-control,
    html.theme-dark .list-tsearch input,
    html.theme-dark .list-tsearch select,
    html.theme-dark .list-tsearch textarea,
    html.theme-dark .theme-board-comment-form textarea,
    html.theme-dark .theme-comment-inline-form textarea,
    html.theme-dark .theme-attach-preview-text,
    html.theme-dark .list-item .imgframe,
    html.theme-dark .list-item .img-wrap,
    html.theme-dark .view-content1 .view-img,
    html.theme-dark .theme-detail-info-label,
    html.theme-dark .theme-mypage-point,
    body.theme-dark .list-tsearch .form-control,
    body.theme-dark .list-tsearch input,
    body.theme-dark .list-tsearch select,
    body.theme-dark .list-tsearch textarea,
    body.theme-dark .theme-board-comment-form textarea,
    body.theme-dark .theme-comment-inline-form textarea,
    body.theme-dark .theme-attach-preview-text,
    body.theme-dark .list-item .imgframe,
    body.theme-dark .list-item .img-wrap,
    body.theme-dark .view-content1 .view-img,
    body.theme-dark .theme-detail-info-label,
    body.theme-dark .theme-mypage-point {
      background: #141417 !important;
      background-color: #141417 !important;
      border-color: #3a3c42 !important;
      color: #e4e4e7 !important;
    }

    html.theme-dark .theme-webtoon-thumb-placeholder,
    html.theme-dark .theme-manhwa-thumb-placeholder,
    html.theme-dark .theme-novel-thumb-placeholder,
    html.theme-dark .theme-anime-thumb-placeholder,
    body.theme-dark .theme-webtoon-thumb-placeholder,
    body.theme-dark .theme-manhwa-thumb-placeholder,
    body.theme-dark .theme-novel-thumb-placeholder,
    body.theme-dark .theme-anime-thumb-placeholder {
      background: #1b1c20 !important;
      background-image: none !important;
      color: #9ca3af !important;
    }

    /* 호버/액티브/강조/스포일러/핀 행 */
    html.theme-dark .serial-list .list-body li:hover,
    html.theme-dark .theme-board-table tr:hover td,
    html.theme-dark .theme-board-download-log-table tbody tr:hover td,
    html.theme-dark .theme-bookmark-list .list-item:hover,
    html.theme-dark .theme-quick-link-grid a:hover,
    html.theme-dark .theme-quick-close a:hover,
    body.theme-dark .serial-list .list-body li:hover,
    body.theme-dark .theme-board-table tr:hover td,
    body.theme-dark .theme-board-download-log-table tbody tr:hover td,
    body.theme-dark .theme-bookmark-list .list-item:hover,
    body.theme-dark .theme-quick-link-grid a:hover,
    body.theme-dark .theme-quick-close a:hover {
      background: #292b30 !important;
      background-color: #292b30 !important;
      color: #ffffff !important;
    }

    html.theme-dark .theme-comment-spoiler,
    body.theme-dark .theme-comment-spoiler {
      background: #262219 !important;
      background-color: #262219 !important;
      border-color: #5c4d2b !important;
      color: #facc15 !important;
    }
    html.theme-dark .comment-media .media.cbest,
    body.theme-dark .comment-media .media.cbest {
      background: #281e1e !important;
      background-color: #281e1e !important;
      border-color: #6b2d2d !important;
    }
    html.theme-dark .theme-board-table tr.theme-board-pin-row td,
    body.theme-dark .theme-board-table tr.theme-board-pin-row td {
      background: #232429 !important;
      background-color: #232429 !important;
    }
    html.theme-dark .theme-board-table tr.theme-board-pin-globalNotice td,
    html.theme-dark .theme-board-table tr.theme-board-pin-notice td,
    body.theme-dark .theme-board-table tr.theme-board-pin-globalNotice td,
    body.theme-dark .theme-board-table tr.theme-board-pin-notice td {
      background: #29211b !important;
      background-color: #29211b !important;
    }
    html.theme-dark .theme-board-table tr.theme-board-pin-globalPin td,
    html.theme-dark .theme-board-table tr.theme-board-pin-pin td,
    body.theme-dark .theme-board-table tr.theme-board-pin-globalPin td,
    body.theme-dark .theme-board-table tr.theme-board-pin-pin td {
      background: #24222c !important;
      background-color: #24222c !important;
    }

    /* 웹진 업데이트 카드 및 링크/뱃지 */
    html.theme-dark .theme-update-webzine .post-list,
    body.theme-dark .theme-update-webzine .post-list {
      background: #222327 !important;
      background-color: #18181b !important;
      border-color: #35373d !important;
      box-shadow: none !important;
    }
    html.theme-dark .theme-update-webzine .post-list:hover,
    body.theme-dark .theme-update-webzine .post-list:hover {
      background: #292b30 !important;
      background-color: #292b30 !important;
      border-color: #4a4d55 !important;
      box-shadow: none !important;
    }
    html.theme-dark .theme-update-webzine .post-image,
    body.theme-dark .theme-update-webzine .post-image {
      background: #18181b !important;
      background-color: #18181b !important;
      border-color: #35373d !important;
    }
    html.theme-dark .theme-update-webzine .post-info,
    body.theme-dark .theme-update-webzine .post-info {
      border-left-color: #35373d !important;
    }
    html.theme-dark .theme-update-webzine .post-subject a,
    body.theme-dark .theme-update-webzine .post-subject a {
      color: #f4f4f5 !important;
    }
    html.theme-dark .theme-update-webzine .post-subject a:visited,
    body.theme-dark .theme-update-webzine .post-subject a:visited,
    html.theme-dark .theme-update-webzine .post-subject a:visited .theme-update-subject-title,
    body.theme-dark .theme-update-webzine .post-subject a:visited .theme-update-subject-title {
      color: #9ca3af !important;
    }
    html.theme-dark .theme-update-webzine .theme-update-all-link,
    body.theme-dark .theme-update-webzine .theme-update-all-link {
      background: #2b2d33 !important;
      background-color: #2b2d33 !important;
      border-color: #464952 !important;
      color: #f4f4f5 !important;
    }
    html.theme-dark .theme-update-webzine .theme-update-all-link:hover,
    body.theme-dark .theme-update-webzine .theme-update-all-link:hover {
      background: #363942 !important;
      background-color: #363942 !important;
      border-color: #5b606d !important;
    }
    html.theme-dark .theme-update-stat,
    html.theme-dark .theme-update-tag,
    html.theme-dark .theme-update-time,
    html.theme-dark .theme-update-episode,
    body.theme-dark .theme-update-stat,
    body.theme-dark .theme-update-tag,
    body.theme-dark .theme-update-time,
    body.theme-dark .theme-update-episode {
      background: #1a1b1e !important;
      background-color: #1a1b1e !important;
      border-color: #383a40 !important;
      color: #d4d4d8 !important;
    }
    html.theme-dark .theme-update-stat.is-comment,
    body.theme-dark .theme-update-stat.is-comment {
      background: #27292e !important;
      background-color: #27292e !important;
      border-color: #464a54 !important;
      color: #cbd5e1 !important;
    }
    html.theme-dark .theme-update-stat.is-like,
    body.theme-dark .theme-update-stat.is-like {
      background: #2d241f !important;
      background-color: #2d241f !important;
      border-color: #5c4335 !important;
      color: #fed7aa !important;
    }

    /* 모바일 상단 검색 드롭다운 */
    html.theme-dark .responsive #top-search .dropdown-menu.ko-12,
    body.theme-dark .responsive #top-search .dropdown-menu.ko-12 {
      border-top-color: #3a3c42 !important;
      background: #1e1f23 !important;
      background-color: #1e1f23 !important;
      box-shadow: 0 8px 18px rgba(0,0,0,.45) !important;
    }
    html.theme-dark .responsive #top-search .theme-mobile-search-form input[name="stx"],
    html.theme-dark .responsive #top-search .theme-mobile-search-close,
    body.theme-dark .responsive #top-search .theme-mobile-search-form input[name="stx"],
    body.theme-dark .responsive #top-search .theme-mobile-search-close {
      border-color: #464952 !important;
      background: #2a2c31 !important;
      background-color: #2a2c31 !important;
      color: #f2f2f2 !important;
    }

    /* 토글 버튼 및 페이지네이션 */
    html.theme-dark .tm-tsearch-toggle,
    body.theme-dark .tm-tsearch-toggle {
      background: #26272b !important;
      background-color: #26272b !important;
      border-color: #3f4147 !important;
      color: #e4e4e7 !important;
    }
    html.theme-dark .tm-tsearch-toggle:hover,
    body.theme-dark .tm-tsearch-toggle:hover {
      background: #303237 !important;
      background-color: #303237 !important;
    }

    html.theme-dark .pg_page,
    html.theme-dark .list-page .pagination > li > a,
    html.theme-dark .theme-comment-pager .pg_page,
    body.theme-dark .pg_page,
    body.theme-dark .list-page .pagination > li > a,
    body.theme-dark .theme-comment-pager .pg_page {
      background: #222327 !important;
      background-color: #18181b !important;
      border-color: #3f4147 !important;
      color: #e4e4e7 !important;
      box-shadow: none !important;
    }
    html.theme-dark .pg_current,
    html.theme-dark .list-page .pagination > .active > a,
    html.theme-dark .theme-comment-pager .pg_current,
    body.theme-dark .pg_current,
    body.theme-dark .list-page .pagination > .active > a,
    body.theme-dark .theme-comment-pager .pg_current {
      background: #3f3f46 !important;
      background-color: #3f3f46 !important;
      border-color: #52525b !important;
      color: #ffffff !important;
    }
  `;

  let isApplyingSidebar = false;
  let isReleasingSticky = false;

  function injectStyle() {
    const id = 'tm-layout-cleaner-style';
    const target = document.head || document.documentElement;
    if (!target) return;

    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('style');
      el.id = id;
      el.textContent = css;
      target.appendChild(el);
    } else if (target.lastElementChild !== el) {
      target.appendChild(el);
    }
  }

  function releaseStickyWrappers() {
    if (isReleasingSticky) return;
    isReleasingSticky = true;

    try {
      const jq = window.jQuery || window.$;
      document.querySelectorAll('.sticky-wrapper').forEach((wrapper) => {
        if (wrapper.closest('.control-sidebar')) return;

        wrapper.classList.remove('is-sticky');
        wrapper.style.setProperty('position', 'static', 'important');
        wrapper.style.setProperty('top', 'auto', 'important');
        wrapper.style.setProperty('bottom', 'auto', 'important');
        wrapper.style.setProperty('left', 'auto', 'important');
        wrapper.style.setProperty('right', 'auto', 'important');
        wrapper.style.setProperty('height', 'auto', 'important');
        wrapper.style.setProperty('float', 'none', 'important');
        wrapper.style.setProperty('transform', 'none', 'important');

        Array.from(wrapper.children).forEach((child) => {
          const el = child;
          el.classList.remove('is-sticky');
          el.style.setProperty('position', 'static', 'important');
          el.style.setProperty('top', 'auto', 'important');
          el.style.setProperty('bottom', 'auto', 'important');
          el.style.setProperty('left', 'auto', 'important');
          el.style.setProperty('right', 'auto', 'important');
          el.style.setProperty('width', '100%', 'important');
          el.style.setProperty('float', 'none', 'important');
          el.style.setProperty('transform', 'none', 'important');
          el.style.setProperty('z-index', 'auto', 'important');

          if (jq && typeof jq.fn === 'object' && typeof jq.fn.unsticky === 'function') {
            try {
              jq(el).unsticky();
            } catch (_) {}
          }
        });
      });
    } finally {
      isReleasingSticky = false;
    }
  }

  function setupSearchToggle(container) {
    if (!container || container.dataset.tmSearchInit === '1') return;
    const form = container.querySelector('form');
    if (!form) return;

    container.dataset.tmSearchInit = '1';
    container.setAttribute('data-tm-collapsed', 'true');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tm-tsearch-toggle';
    btn.setAttribute('aria-expanded', 'false');

    const label = document.createElement('span');
    label.textContent = '검색 필터 열기';
    const icon = document.createElement('span');
    icon.textContent = '+';

    btn.appendChild(label);
    btn.appendChild(icon);

    const syncState = () => {
      const collapsed = container.getAttribute('data-tm-collapsed') === 'true';
      btn.setAttribute('aria-expanded', String(!collapsed));
      label.textContent = collapsed ? '검색 필터 열기' : '검색 필터 닫기';
      icon.textContent = collapsed ? '+' : '−';
    };

    const toggle = (event) => {
      event.preventDefault();
      event.stopPropagation();
      const collapsed = container.getAttribute('data-tm-collapsed') === 'true';
      container.setAttribute('data-tm-collapsed', collapsed ? 'false' : 'true');
      syncState();
    };

    btn.addEventListener('click', toggle);
    container.insertBefore(btn, form);
    syncState();
  }

  function computeSidebarWidth() {
    const vw = window.innerWidth || document.documentElement.clientWidth || CONTAINER_MAX_WIDTH;
    return Math.min(SIDEBAR_MAX_WIDTH, vw);
  }

  function positionControlSidebar(forceScrollTop = false) {
    if (isApplyingSidebar) return;
    isApplyingSidebar = true;

    try {
      const body = document.body;
      const sidebar = document.querySelector('.control-sidebar');
      const content = document.querySelector('.control-sidebar-content');
      const isOpen =
        Boolean(body && body.classList.contains('control-sidebar-open')) ||
        Boolean(sidebar && sidebar.classList.contains('control-sidebar-open'));

      const widthPx = `${computeSidebarWidth()}px`;
      if (body && body.style.getPropertyValue('--tm-sidebar-width') !== widthPx) {
        body.style.setProperty('--tm-sidebar-width', widthPx);
      }

      if (!isOpen) {
        if (content && content.dataset.tmSidebarOpen === '1') {
          content.dataset.tmSidebarOpen = '0';
        }
        return;
      }

      if (sidebar) {
        sidebar.style.setProperty('position', 'fixed', 'important');
        sidebar.style.setProperty('top', '0px', 'important');
        sidebar.style.setProperty('right', '0px', 'important');
        sidebar.style.setProperty('bottom', '0px', 'important');
        sidebar.style.setProperty('left', 'auto', 'important');
        sidebar.style.setProperty('width', widthPx, 'important');
        sidebar.style.setProperty('transform', 'none', 'important');
        sidebar.style.setProperty('margin', '0px', 'important');
        sidebar.style.setProperty('padding', '0px', 'important');
      }

      if (content) {
        content.style.setProperty('position', 'relative', 'important');
        content.style.setProperty('top', '0px', 'important');
        content.style.setProperty('right', '0px', 'important');
        content.style.setProperty('left', '0px', 'important');
        content.style.setProperty('width', '100%', 'important');
        content.style.setProperty('max-width', '100%', 'important');
        content.style.setProperty('height', '100%', 'important');
        content.style.setProperty('max-height', '100vh', 'important');
        content.style.setProperty('transform', 'none', 'important');
        content.style.setProperty('margin', '0px', 'important');

        if (forceScrollTop || content.dataset.tmSidebarOpen !== '1') {
          content.scrollTop = 0;
          content.dataset.tmSidebarOpen = '1';
        }

        const wrapper = content.closest('.sticky-wrapper, .control-sidebar-content-sticky-wrapper');
        if (wrapper) {
          wrapper.style.setProperty('position', 'static', 'important');
          wrapper.style.setProperty('width', '100%', 'important');
          wrapper.style.setProperty('max-width', '100%', 'important');
          wrapper.style.setProperty('height', '100%', 'important');
          wrapper.style.setProperty('transform', 'none', 'important');
          wrapper.style.setProperty('margin', '0px', 'important');
          wrapper.style.setProperty('padding', '0px', 'important');
        }
      }
    } finally {
      isApplyingSidebar = false;
    }
  }

  function cleanDom() {
    injectStyle();
    releaseStickyWrappers();
    positionControlSidebar(false);

    document
      .querySelectorAll('.theme-viewer-floating-nav, .theme-viewer-head, .theme-viewer-nav')
      .forEach((el) => el.remove());

    document.querySelectorAll('.list-tsearch').forEach((box) => {
      setupSearchToggle(box);
    });

    document
      .querySelectorAll('section#main-banner-view.thema-home-banner-grid')
      .forEach((el) => el.remove());

    document
      .querySelectorAll('.navbar-nav.nav-13 > li')
      .forEach((li) => {
        const directLink = li.querySelector(':scope > a');
        const label = (directLink ? directLink.textContent : li.textContent || '')
          .replace(/\s+/g, ' ')
          .trim()
          .split(' ')[0];
        if (
          li.matches(
            '.theme-anime-menu, .theme-replay-menu, .theme-game-menu, .theme-community-menu, .theme-recommended-sites-menu, .theme-ad-inquiry-menu'
          ) ||
          TARGET_NAV13_LABELS.has(label)
        ) {
          li.remove();
        }
      });

    document
      .querySelectorAll('.control-sidebar-content section.theme-quick-section')
      .forEach((section) => {
        const heading = section.querySelector('h4');
        const title = (heading ? heading.textContent : '').trim();
        if (TARGET_SIDEBAR_SECTIONS.has(title)) {
          section.remove();
        }
      });

    const mobileNav = document.getElementById('mobile_nav');
    if (mobileNav) {
      mobileNav.querySelectorAll('ul > li').forEach((li) => {
        const label = (li.textContent || '').trim();
        if (TARGET_MOBILE_LABELS.has(label)) {
          li.remove();
        }
      });
    }

    document.querySelectorAll('.navbar-custom-menu').forEach((menu) => {
      menu.querySelectorAll('li').forEach((li) => {
        const hasHiddenXs = li.classList.contains('hidden-xs');
        const isRandom = Boolean(
          li.querySelector('a[href*="random.php"], [data-original-title*="랜덤추천"]')
        );
        if (hasHiddenXs || isRandom) {
          li.remove();
        }
      });
    });
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target && event.target.closest
      ? event.target.closest('[data-toggle="control-sidebar"]')
      : null;
    if (!trigger) return;
    [0, 30, 120, 300].forEach((ms) => setTimeout(() => positionControlSidebar(ms === 0), ms));
  }, true);

  window.addEventListener('resize', () => positionControlSidebar(false), { passive: true });
  window.addEventListener('scroll', releaseStickyWrappers, { passive: true });

  injectStyle();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      cleanDom();
      const target = document.body || document.documentElement;
      if (!target) return;
      let scheduled = false;
      new MutationObserver(() => {
        if (isApplyingSidebar || isReleasingSticky || scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => {
          scheduled = false;
          cleanDom();
        });
      }).observe(target, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'style'],
      });
    }, { once: true });
  } else {
    cleanDom();
  }
})();

export const APP_ANTD_THEME = {
  token: {
    colorPrimary: "#0958d9",
    colorInfo: "#0958d9",
    // Link and preset-tag text sit on near-white surfaces, where antd's default
    // blue-6 / gold-7 / green-7 / orange-7 land between 2.2:1 and 4.1:1 — below
    // the 4.5:1 AA floor. Blue-7 and the 8/9 palette steps clear it.
    colorLink: "#0958d9",
    colorLinkHover: "#003eb3",
    colorLinkActive: "#002c8c",
    gold7: "#874d00",
    green7: "#237804",
    orange7: "#ad4e00",
    colorText: "#0f172a",
    colorTextSecondary: "#475569",
    colorTextTertiary: "#475569",
    // antd defaults land below AA on our near-white surfaces: red-5 danger text is
    // 3.15:1 on #fafbfc and #bfbfbf placeholders are 1.8:1 on white. Red-7 clears 5.3:1
    // and slate-500 placeholders clear 4.7:1 while staying lighter than the #0f172a copy.
    colorError: "#cf1322",
    colorTextPlaceholder: "#64748b",
    colorBorder: "#e2e8f0",
    colorBorderSecondary: "#eef2f6",
    colorBgLayout: "#f8fafc",
    colorBgContainer: "#ffffff",
    colorTextDisabled: "#64748b",
    colorBgContainerDisabled: "#f1f5f9",
    borderRadius: 8,
    controlHeight: 36,
    fontFamily: '"Be Vietnam Pro", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  components: {
    // White labels on the primary fill need blue-7 (5.9:1); blue-6 gives 4.1:1.
    Button: {
      borderRadius: 8,
      controlHeight: 36,
      fontWeight: 600,
      colorPrimary: "#0958d9",
      colorPrimaryHover: "#003eb3",
      colorPrimaryActive: "#002c8c",
      primaryColor: "#ffffff",
    },
    Menu: {
      itemBg: "#ffffff",
      itemColor: "#334155",
      itemHoverBg: "#f1f5f9",
      itemHoverColor: "#0f172a",
      itemSelectedBg: "#eff6ff",
      itemSelectedColor: "#0958d9",
    },
    Card: {
      borderRadiusLG: 10,
      paddingLG: 20,
    },
    Table: {
      headerBg: "#ffffff",
      headerColor: "#475569",
      borderColor: "#e2e8f0",
    },
    Input: {
      borderRadius: 8,
      controlHeight: 36,
    },
    Select: {
      borderRadius: 8,
      controlHeight: 36,
    },
    Tabs: {
      titleFontSize: 15,
      itemColor: "#475569",
      itemHoverColor: "#0f172a",
      itemSelectedColor: "#0958d9",
      inkBarColor: "#0958d9",
      horizontalMargin: "0 0 16px 0",
    },
  },
};

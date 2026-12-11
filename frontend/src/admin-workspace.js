import { BackButton } from "./back-button.js";
import React, { useEffect, useRef, useState } from "react";

const h = React.createElement;
export const portfolioOptions = ["P&A", "ARM", "IB", "Hub", "MBIB Services", "MBIB .co.uk"];
export const defaultAdminView = { search: "", fy: "all", level: "all", technology: "all", portfolio: "all", prioritised: "all", group: "none", tab: "Estimates", scroll: 0 };
export function estimateDetails(record) {
  const form = record.payload?.service?.formData || {};
  return Object.fromEntries(["fy", "portfolio", "prioritised", "changeName", "featureName", "featureReference", "featureLink", "featureNotes"].map(key => [key,
    String((key === "fy" || key === "portfolio" || key === "prioritised" ? form[key] ?? record.payload?.[key] : record[key] || record.payload?.[key] || form[key]) || "").trim()
  ]));
}
export function estimateTechnologies(record) {
  return ["service", "native", "react"].filter(area => record.payload?.[area]?.estimate);
}
export function filterAdminEstimates(records, view) {
  const search = view.search.trim().toLowerCase();
  return records.filter(record => {
    const details = estimateDetails(record);
    return ["Level 0", "Level 1", "Level 2"].includes(record.estimateLevel)
      && (view.fy === "all" || details.fy === view.fy)
      && (view.level === "all" || record.estimateLevel === view.level)
      && (view.technology === "all" || estimateTechnologies(record).includes(view.technology))
      && (view.portfolio === "all" || details.portfolio === view.portfolio)
      && (view.prioritised === "all" || details.prioritised === view.prioritised)
      && (!search || [details.changeName, details.featureName, details.featureReference].join(" ").toLowerCase().includes(search));
  });
}

export function AdminWorkspace(props) {
  const { records, actuals, view, setView, loading, error, message, authenticated, onUnlock, login, onClose, onRetry, onOpen, onSave, onExport, advanced } = props;
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState({});
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const scroller = useRef(null);
  useEffect(() => { if (scroller.current) scroller.current.scrollTop = view.scroll; }, []);
  const change = (key, value) => setView(current => ({ ...current, [key]: value, scroll: 0 }));
  const filtered = filterAdminEstimates(records, view);
  const choices = (key, defaults = []) => [...new Set([...defaults, ...records.map(record => estimateDetails(record)[key]).filter(Boolean)])].sort();
  const select = (label, key, values, unset) => h("label", { className: "field", key }, h("span", null, label),
    h("select", { value: view[key], onChange: event => change(key, event.target.value) },
      h("option", { value: "all" }, `All ${label === "FY" ? "financial years" : label.toLowerCase()}`),
      values.map(value => h("option", { value, key: value }, value === "service" ? "Service" : value === "native" ? "Native" : value === "react" ? "React" : value)),
      unset ? h("option", { value: "" }, `${label} not set`) : null));
  const beginEdit = record => { setEditing(record); setDraft(estimateDetails(record)); setEditError(""); };
  const groups = new Map();
  filtered.forEach(record => {
    const details = estimateDetails(record);
    const key = view.group === "fy" ? (details.fy ? `FY ${details.fy}` : "FY not set") : view.group === "feature" ? details.featureName || "Feature not set" : "All estimates";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  });
  const pd = value => typeof value === "number" && Number.isFinite(value) ? `${value.toLocaleString(undefined, { maximumFractionDigits: 2 })} PD` : "—";
  const table = items => h("div", { className: "manager-table-wrap" }, h("table", { className: "manager-table" },
    h("thead", null, h("tr", null, ["FY / Portfolio", "Level", "Change / Feature", "Technology / Effort", "Prioritised", "Status", "Updated", "Actions"].map(label => h("th", { key: label, scope: "col" }, label)))),
    h("tbody", null, items.map(record => {
      const details = estimateDetails(record);
      return h("tr", { key: record.id },
        h("td", null, details.fy || "FY not set", h("small", null, details.portfolio || "Portfolio not set")),
        h("td", null, h("span", { className: "manager-badge" }, record.estimateLevel)),
        h("td", null, h("strong", null, details.changeName || "Unnamed estimate"), h("small", null, details.featureName || "Feature not set"), h("small", null, details.featureReference)),
        h("td", null, estimateTechnologies(record).map(area => h("div", { key: area }, `${area[0].toUpperCase() + area.slice(1)} · ${pd(record.payload[area].estimate.totalPersonDays)}`))),
        h("td", null, details.prioritised || "Not set"),
        h("td", null, record.payload?.governance?.status || "Draft"),
        h("td", null, record.updatedAt ? new Date(record.updatedAt).toLocaleDateString() : "—", h("small", null, record.storageSource === "local" ? "This browser" : "Server")),
        h("td", null, h("div", { className: "manager-row-actions" },
          h("button", { className: "primary-button compact-action-button", onClick: () => { setView(current => ({ ...current, scroll: scroller.current?.scrollTop || 0 })); onOpen(record, view.technology === "all" ? "" : view.technology); } }, "Open"),
          authenticated ? h("button", { className: "secondary-button compact-action-button", onClick: () => beginEdit(record) }, "Edit Details") : null)));
    }))));
  const actualQuery = view.search.trim().toLowerCase();
  const visibleActuals = actuals.filter(record => [record.changeName, record.featureName, record.featureReference, record.description].join(" ").toLowerCase().includes(actualQuery));
  return h("main", { className: "estimate-manager", ref: scroller },
    h("header", { className: "manager-header" },
      h("div", null, h("p", { className: "eyebrow" }, "ESTIMATE ADMIN"), h("h1", null, "Manage Estimates"), h("p", null, "Find saved work, review delivery estimates, and keep planning details up to date.")),
      h("div", { className: "manager-row-actions" }, h(BackButton, { onClick: onClose }),
        !authenticated ? h("button", { className: "secondary-button", onClick: onUnlock }, "Unlock editing") : h("span", { className: "manager-badge" }, "Editing unlocked"))),
    login,
    h("nav", { className: "estimate-admin-table-tabs", "aria-label": "Admin sections" }, ["Estimates", "Actuals", ...(authenticated ? ["Advanced"] : [])].map(tab => h("button", { key: tab, className: `estimate-admin-table-tab${view.tab === tab ? " active" : ""}`, onClick: () => change("tab", tab) }, tab))),
    h("div", { className: error ? "manager-connection manager-warning" : "manager-connection", role: "status" },
      h("span", null, loading ? "Loading saved data…" : error || `${records.length} saved estimates available · ${records.filter(record => record.storageSource === "local").length} stored in this browser`),
      h("button", { className: "secondary-button compact-action-button", disabled: loading, onClick: onRetry }, error ? "Retry connection" : "Refresh data")),
    message ? h("p", { role: "status", className: "success-text" }, message) : null,
    view.tab !== "Advanced" ? h("section", { className: "manager-filters", "aria-label": "Filter saved records" },
      h("label", { className: "field manager-search" }, h("span", null, "Search"), h("input", { type: "search", placeholder: "Change name, feature or reference", value: view.search, onChange: event => change("search", event.target.value) })),
      view.tab === "Estimates" ? h(React.Fragment, null,
        select("FY", "fy", choices("fy", ["25/26", "26/27"]), true), select("Levels", "level", ["Level 0", "Level 1", "Level 2"]),
        select("Technology", "technology", ["service", "native", "react"]), select("Portfolio", "portfolio", choices("portfolio"), true), select("Prioritised", "prioritised", ["Yes", "No"], true),
        h("label", { className: "field" }, h("span", null, "Group by"), h("select", { value: view.group, onChange: event => change("group", event.target.value) }, h("option", { value: "none" }, "No grouping"), h("option", { value: "fy" }, "Financial Year"), h("option", { value: "feature" }, "Feature")))) : null,
      h("button", { className: "secondary-button", onClick: () => setView({ ...defaultAdminView, tab: view.tab }) }, "Clear filters")) : null,
    view.tab === "Estimates" ? h(React.Fragment, null,
      h("div", { className: "saved-estimates-subheader" }, h("p", null, `Showing ${filtered.length} of ${records.length} estimates · newest first`),
        h("button", { className: "primary-button", disabled: loading || !filtered.length, onClick: () => onExport(filtered, view.fy) }, `Download Excel (${filtered.length})`)),
      !loading && !filtered.length ? h("p", { className: "manager-empty" }, error && !records.length ? "Saved estimates are unavailable. Retry the connection to load server records." : records.length ? "No estimates match these filters. Clear filters or choose different values." : "No estimates have been saved yet.") : null,
      [...groups].map(([name, items]) => h("section", { key: name, className: "manager-group" }, view.group !== "none" ? h("h2", null, `${name} (${items.length})`) : null, table(items)))) : null,
    view.tab === "Actuals" ? h("section", null, h("p", null, `${visibleActuals.length} actuals records. Estimate filters do not apply to actuals.`),
      !visibleActuals.length ? h("p", { className: "manager-empty" }, "No matching actuals records.") : h("div", { className: "manager-table-wrap" }, h("table", { className: "manager-table" },
        h("thead", null, h("tr", null, ["Change", "Feature", "Reference", "Technology", "Sprints"].map(label => h("th", { key: label }, label)))),
        h("tbody", null, visibleActuals.map(record => h("tr", { key: record.id }, [record.changeName, record.featureName || record.description, record.featureReference || record.dpmDigiLink, record.technologyChannel || record.technology, record.actualsSprints || record.numberOfSprints].map((value, index) => h("td", { key: index }, value || "—"))))))),
      authenticated ? h("button", { className: "secondary-button", onClick: () => props.onEditActuals() }, "Edit actuals in Advanced") : null) : null,
    view.tab === "Advanced" && authenticated ? h("section", null, h("h2", null, "Advanced data editor"), h("p", null, "Edit full estimate payloads and actuals. Save each changed row explicitly."), advanced) : null,
    editing ? h("div", { className: "modal-backdrop" }, h("form", { className: "manager-details", role: "dialog", "aria-modal": "true", "aria-label": "Edit estimate details", onSubmit: async event => {
      event.preventDefault(); setSaving(true); setEditError("");
      try { await onSave(editing, draft); setEditing(null); } catch (error) { setEditError(error.message); } finally { setSaving(false); }
    } }, h("h2", null, "Edit Details"), h("p", null, `${editing.estimateLevel} · ${editing.changeName}`),
      h("div", { className: "manager-details-grid" }, Object.keys(draft).map(key => {
        const labels = { fy: "FY", portfolio: "Portfolio", prioritised: "Prioritised", changeName: "Change Name", featureName: "Feature Name", featureReference: "Feature Reference", featureLink: "Feature Link", featureNotes: "Feature Notes" };
        const options = key === "fy" ? choices("fy", ["25/26", "26/27"]) : key === "portfolio" ? portfolioOptions : ["Yes", "No"];
        const inputProps = { value: draft[key], disabled: saving, onChange: event => setDraft(current => ({ ...current, [key]: event.target.value })) };
        return h("label", { className: "field", key }, h("span", null, labels[key]), key === "fy" || key === "prioritised" || key === "portfolio" ? h("select", inputProps, h("option", { value: "" }, "Not set"), options.map(option => h("option", { key: option, value: option }, option))) : h(key === "featureNotes" ? "textarea" : "input", { ...inputProps, required: key === "changeName" }));
      })), editError ? h("p", { role: "alert", className: "error-text" }, editError) : null,
      h("div", { className: "manager-row-actions" }, h("button", { type: "submit", className: "primary-button", disabled: saving }, saving ? "Saving…" : "Save Details"), h("button", { type: "button", className: "secondary-button", disabled: saving, onClick: () => setEditing(null) }, "Cancel")))) : null);
}

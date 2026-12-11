import { BackButton } from "./back-button.js";
import { AdminWorkspace, defaultAdminView, portfolioOptions } from "./admin-workspace.js";
import { EstimateCatalogue } from "./catalogue.js";
import { GraphicalAnalysis } from "./graphical-analysis.js";
import { EstimatePrinciples } from "./estimate-principles.js";
import { combineTechnologyEffort } from "./level-zero-summary.js";
import { HomePage } from "./home-navigation.js";
import { AboutPage } from "./about.js";
import { buildExcelWorkbook } from "./excel-export.js";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

const estimateLevelOptions = ["Level 0", "Level 1", "Level 2"];
const adminEstimateTableTabs = ["Level 0", "Level 1", "Level 2", "Actuals"];
const adminConsolePasscode = "AdminLoginUser";
const changeTypeOptions = ["Service Changes", "Native Change", "React Change"];
const changeTypeDisplayLabels = {
  "Service Changes": "Digital Service Change",
  "Native Change": "Digital Native Change",
  "React Change": "Digital React Change"
};
const levelOneTabs = [
  { key: "service", label: "Service Data" },
  { key: "react", label: "React Data" },
  { key: "native", label: "Native Data" }
];
const workBreakdownTypeOptions = ["Gateway", "Service", "Graph", "Other"];
const componentWorkBreakdownTypeOptions = ["New Component", "Changed Component", "Modified Screen", "New Screen", "Other"];
const workBreakdownChangeOptions = ["New", "Modify", "Regression"];
const workBreakdownComplexityEffort = {
  "Very Simple": 0.5,
  "Simple": 1,
  "Medium": 2,
  "Complex": 3,
  "Very Complex": 4
};
const raiddTypeOptions = ["Risk", "Assumption", "Issue", "Dependency", "Decision"];
const raiddLikelihoodOptions = ["Low", "Medium", "High"];
const genAiCategoryOptions = ["Dev/Test Activity", "Design/Documentation"];
const defaultGenAiUsageItems = [
  { id: "genai-1", category: "Dev/Test Activity", activity: "Services - Codegen usage to generate entities, DTOs", tool: "CodeGen", efficiencyGain: "N/A", isUsed: false },
  { id: "genai-2", category: "Dev/Test Activity", activity: "IB/BA - Nswag tool usage to generate entities, DTOs", tool: "Nswag", efficiencyGain: "N/A", isUsed: false },
  { id: "genai-3", category: "Dev/Test Activity", activity: "Dev stub creation/modification", tool: "Copilot", efficiencyGain: "N/A", isUsed: false },
  { id: "genai-4", category: "Dev/Test Activity", activity: "Agent/Adapter files creation/updation", tool: "Copilot", efficiencyGain: "N/A", isUsed: false },
  { id: "genai-5", category: "Dev/Test Activity", activity: "Business logic updation", tool: "Copilot", efficiencyGain: "N/A", isUsed: false },
  { id: "genai-6", category: "Dev/Test Activity", activity: "Test case creation/updation with Enhancing code coverage", tool: "Copilot", efficiencyGain: "50", isUsed: false },
  { id: "genai-7", category: "Dev/Test Activity", activity: "Resolving build issues", tool: "Copilot", efficiencyGain: "N/A", isUsed: false },
  { id: "genai-8", category: "Dev/Test Activity", activity: "PR review by copilot", tool: "Copilot", efficiencyGain: "33.33333333", isUsed: false },
  { id: "genai-9", category: "Dev/Test Activity", activity: "Code quality expectations are more clear", tool: "Copilot", efficiencyGain: "N/A", isUsed: false },
  { id: "genai-10", category: "Dev/Test Activity", activity: "Understanding of the existing codebase", tool: "Copilot/KT", efficiencyGain: "20", isUsed: false },
  { id: "genai-11", category: "Design/Documentation", activity: "Stories skeleton creation", tool: "Copilot", efficiencyGain: "30", isUsed: false },
  { id: "genai-12", category: "Design/Documentation", activity: "LLD creation", tool: "Copilot/KT", efficiencyGain: "20", isUsed: false },
  { id: "genai-13", category: "Design/Documentation", activity: "Service Specification Updates", tool: "KT", efficiencyGain: "30", isUsed: false }
];
const defaultServicePanelCompletion = {
  workBreakdown: false,
  raidd: false,
  genAiUsage: false,
  readinessCriteria: false
};
const emptyDetailedPanelState = {
  service: "",
  react: "",
  native: ""
};
const defaultDetailedPanelCompletion = {
  service: { ...defaultServicePanelCompletion },
  react: { ...defaultServicePanelCompletion },
  native: { ...defaultServicePanelCompletion }
};
const emptyDetailedItemsByArea = {
  service: [],
  react: [],
  native: []
};
const defaultGenAiUsageItemsByArea = {
  service: defaultGenAiUsageItems.map((item) => ({ ...item })),
  react: defaultGenAiUsageItems.map((item) => ({ ...item })),
  native: defaultGenAiUsageItems.map((item) => ({ ...item }))
};
const levelOneRequiredHeaderFields = [
  "changeName",
  "estimateCompletedBy",
  "teamAllocation",
  "targetSprints",
  "releaseTarget",
  "overview",
  "scope"
];
const levelOneHiddenServiceFieldKeys = ["impactedServices"];
const readinessStatusOptions = ["Approved", "Completed. Awaiting Approval", "Not Complete", "Not Available"];
const siWalkthroughStatusOptions = ["Not Completed", "Completed"];
const readinessStateOptions = ["Met", "Not Met Accepted Position", "Not Met"];
const defaultReadinessCriteria = [
  {
    key: "approvedSolutionIntent",
    label: "Approved Solution Intent (via TDF)",
    status: "Not Complete",
    documentLink: "",
    readinessState: "Not Met",
    comments: ""
  },
  {
    key: "siWalkthroughComplete",
    label: "SI Walkthrough complete",
    status: "Not Completed",
    documentLink: "",
    readinessState: "Not Met",
    comments: ""
  },
  {
    key: "lowLevelDesign",
    label: "Low level Design",
    status: "Not Complete",
    documentLink: "",
    readinessState: "Not Met",
    comments: ""
  },
  {
    key: "testApproach",
    label: "Test Approach",
    status: "Not Complete",
    documentLink: "",
    readinessState: "Not Met",
    comments: ""
  }
];
const defaultReadinessCriteriaByArea = {
  service: defaultReadinessCriteria.map((item) => ({ ...item })),
  react: defaultReadinessCriteria.map((item) => ({ ...item })),
  native: defaultReadinessCriteria.map((item) => ({ ...item }))
};

const defaultServiceChangeForm = {
  fy: "",
  portfolio: "",
  prioritised: "",
  changeName: "",
  featureName: "",
  featureReference: "",
  featureLink: "",
  featureNotes: "",
  estimateCompletedBy: "",
  teamAllocation: "",
  targetSprints: "",
  releaseTarget: "",
  overview: "",
  scope: "",
  impactedServices: "1-2",
  integrationComplexity: "None",
  securityComplexity: "None",
  changeType: "Config-only",
  testingComplexity: "Low",
  thirdPartyComplexity: "None",
  numberOfEngineers: 1
};

const defaultNativeChangeForm = {
  nativeScreens: "1-2",
  screenComplexity: "Low (Minor Changes / Reuse)",
  useCaseComplexity: "None / Minimal",
  platformScope: "Single Platform (iOS Or Android)",
  testingReleaseComplexity: "Low (Happy Path, Limited Regression)",
  numberOfEngineers: 1
};

const defaultReactChangeForm = {
  reactScreens: "1-3",
  screenComplexity: "Low (Simple Forms, Limited Validation)",
  integrationComplexity: "None / Stubs Only",
  flowComplexity: "Linear (Happy Path)",
  testingReleaseComplexity: "Low (Basic Regression)",
  numberOfEngineers: 1
};

const configUrls = {
  service: {
    "Level 0": "./service-change-estimate-config.json?v=9",
    "Level 1": "./service-change-estimate-config-level-1.json?v=3",
    "Level 2": "./service-change-estimate-config-level-1.json?v=3"
  },
  native: {
    "Level 0": "./native-change-estimate-config.json?v=8",
    "Level 1": "./native-change-estimate-config-level-1.json?v=5",
    "Level 2": "./native-change-estimate-config-level-1.json?v=5"
  },
  react: {
    "Level 0": "./react-change-estimate-config.json?v=7",
    "Level 1": "./react-change-estimate-config-level-1.json?v=6",
    "Level 2": "./react-change-estimate-config-level-1.json?v=6"
  }
};
const apiBaseUrl = window.location.origin;
const levelZeroLocalStorageKey = "estimating-tool-level-zero-estimates";
const actualsLocalStorageKey = "estimating-tool-release-actuals";
const estimateGovernanceStatusOptions = ["Draft", "Awaiting Review", "Approved at Board"];
const actualTechnologyChannelOptions = ["React", "Native", "Service"];
const defaultEstimateGovernance = {
  status: "Draft",
  approvalDate: "",
  notes: ""
};
const defaultActualsForm = {
  featureName: "",
  featureReference: "",
  featureLink: "",
  linkedEstimateId: "",
  linkedEstimateLevel: "",
  linkedEstimateType: "",
  changeName: "",
  technologyChannel: "Service",
  actualsSprints: "",
  numberOfPersonDays: "",
  duration: "",
  actualRelease: "",
  comments: ""
};
const defaultManualRelationshipForm = {
  sourceKey: "",
  targetKey: "",
  notes: ""
};

function buildFormsByLevel(defaultValues) {
  return estimateLevelOptions.reduce((forms, level) => ({
    ...forms,
    [level]: { ...defaultValues }
  }), {});
}

function App() {
  const [currentScreen, setCurrentScreen] = useState("level-selection");
  const [selectedEstimateLevel, setSelectedEstimateLevel] = useState("");
  const [activeLevelOneTab, setActiveLevelOneTab] = useState("service");
  const [serviceFormsByLevel, setServiceFormsByLevel] = useState(buildFormsByLevel(defaultServiceChangeForm));
  const [nativeFormsByLevel, setNativeFormsByLevel] = useState(buildFormsByLevel(defaultNativeChangeForm));
  const [reactFormsByLevel, setReactFormsByLevel] = useState(buildFormsByLevel(defaultReactChangeForm));
  const [estimateGovernanceByLevel, setEstimateGovernanceByLevel] = useState(buildFormsByLevel(defaultEstimateGovernance));
  const [serviceEstimateConfig, setServiceEstimateConfig] = useState(null);
  const [nativeEstimateConfig, setNativeEstimateConfig] = useState(null);
  const [reactEstimateConfig, setReactEstimateConfig] = useState(null);
  const [serviceEstimate, setServiceEstimate] = useState(null);
  const [nativeEstimate, setNativeEstimate] = useState(null);
  const [reactEstimate, setReactEstimate] = useState(null);
  const [activeDetailedPanels, setActiveDetailedPanels] = useState(emptyDetailedPanelState);
  const [detailedPanelCompletion, setDetailedPanelCompletion] = useState(defaultDetailedPanelCompletion);
  const [workBreakdownItemsByArea, setWorkBreakdownItemsByArea] = useState(emptyDetailedItemsByArea);
  const [raiddItemsByArea, setRaiddItemsByArea] = useState(emptyDetailedItemsByArea);
  const [genAiUsageItemsByArea, setGenAiUsageItemsByArea] = useState(defaultGenAiUsageItemsByArea);
  const [readinessCriteriaByArea, setReadinessCriteriaByArea] = useState(defaultReadinessCriteriaByArea);
  const [editingWorkBreakdownItemIds, setEditingWorkBreakdownItemIds] = useState(emptyDetailedPanelState);
  const [editingRaiddItemIds, setEditingRaiddItemIds] = useState(emptyDetailedPanelState);
  const [editingGenAiUsageItemIds, setEditingGenAiUsageItemIds] = useState(emptyDetailedPanelState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [aiReviews, setAiReviews] = useState({});
  const [aiReviewLoadingKey, setAiReviewLoadingKey] = useState("");
  const [aiReviewErrors, setAiReviewErrors] = useState({});
  const [levelZeroSavedEstimates, setLevelZeroSavedEstimates] = useState([]);
  const [levelZeroModalMode, setLevelZeroModalMode] = useState("");
  const [savedEstimateTypeFilter, setSavedEstimateTypeFilter] = useState("");
  const [savedEstimateSearchTerm, setSavedEstimateSearchTerm] = useState("");
  const [adminEstimateLevelFilter, setAdminEstimateLevelFilter] = useState("");
  const [adminView, setAdminView] = useState(defaultAdminView);
  const [returnToAdmin, setReturnToAdmin] = useState(false);
  const [adminConnectionMessage, setAdminConnectionMessage] = useState("");
  const [adminTableTab, setAdminTableTab] = useState("Level 0");
  const [adminTableFinancialYear, setAdminTableFinancialYear] = useState("all");
  const [adminTableMessage, setAdminTableMessage] = useState("");
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [pendingAdminModalMode, setPendingAdminModalMode] = useState("");
  const [adminPasscodeInput, setAdminPasscodeInput] = useState("");
  const [adminLoginError, setAdminLoginError] = useState("");
  const [knownFeatureNames, setKnownFeatureNames] = useState([]);
  const [knownFeatures, setKnownFeatures] = useState([]);
  const [creatingFeature, setCreatingFeature] = useState(false);
  const [levelZeroSaveMessage, setLevelZeroSaveMessage] = useState("");
  const [levelZeroSaveConfirmation, setLevelZeroSaveConfirmation] = useState("");
  const [activeSavedEstimateId, setActiveSavedEstimateId] = useState("");
  const [activeSavedEstimateStorageSource, setActiveSavedEstimateStorageSource] = useState("");
  const [needsOpenedEstimateBaseline, setNeedsOpenedEstimateBaseline] = useState(false);
  const [lastSavedEstimateSignature, setLastSavedEstimateSignature] = useState("");
  const [hasUnsavedEstimateChanges, setHasUnsavedEstimateChanges] = useState(false);
  const [levelZeroEstimatesLoading, setLevelZeroEstimatesLoading] = useState(false);
  const [levelZeroEstimateError, setLevelZeroEstimateError] = useState("");
  const [actualsRecords, setActualsRecords] = useState([]);
  const [actualsForm, setActualsForm] = useState(defaultActualsForm);
  const [editingActualsId, setEditingActualsId] = useState("");
  const [actualsLoading, setActualsLoading] = useState(false);
  const [actualsError, setActualsError] = useState("");
  const [actualsMessage, setActualsMessage] = useState("");
  const [actualsSearchTerm, setActualsSearchTerm] = useState("");
  const [actualsLevelTwoEstimates, setActualsLevelTwoEstimates] = useState([]);
  const [actualsEstimateLookupTerm, setActualsEstimateLookupTerm] = useState("");
  const [relationshipSavedEstimates, setRelationshipSavedEstimates] = useState([]);
  const [relationshipActualsRecords, setRelationshipActualsRecords] = useState([]);
  const [manualRelationshipRecords, setManualRelationshipRecords] = useState([]);
  const [manualRelationshipForm, setManualRelationshipForm] = useState(defaultManualRelationshipForm);
  const [manualRelationshipMessage, setManualRelationshipMessage] = useState("");
  const [relationshipLoading, setRelationshipLoading] = useState(false);
  const [relationshipError, setRelationshipError] = useState("");
  const [saveBeforeLeavingPrompt, setSaveBeforeLeavingPrompt] = useState(null);
  const [selectedChangeTypes, setSelectedChangeTypes] = useState({
    "Service Changes": false,
    "Native Change": false,
    "React Change": false
  });

  const formData = serviceFormsByLevel[selectedEstimateLevel];
  const nativeFormData = nativeFormsByLevel[selectedEstimateLevel];
  const reactFormData = reactFormsByLevel[selectedEstimateLevel];
  const estimateGovernance = estimateGovernanceByLevel[selectedEstimateLevel] || defaultEstimateGovernance;
  const activeServicePanel = activeDetailedPanels.service;
  const servicePanelCompletion = detailedPanelCompletion.service;
  const serviceWorkBreakdownItems = workBreakdownItemsByArea.service;
  const raiddItems = raiddItemsByArea.service;
  const genAiUsageItems = genAiUsageItemsByArea.service;
  const readinessCriteria = readinessCriteriaByArea.service;
  const editingServiceWorkBreakdownItemId = editingWorkBreakdownItemIds.service;
  const editingRaiddItemId = editingRaiddItemIds.service;
  const editingGenAiUsageItemId = editingGenAiUsageItemIds.service;
  const isServiceChangeEnabled = selectedChangeTypes["Service Changes"];
  const isNativeChangeEnabled = selectedChangeTypes["Native Change"];
  const isReactChangeEnabled = selectedChangeTypes["React Change"];
  const isLevelZero = selectedEstimateLevel === "Level 0";
  const isLevelOne = selectedEstimateLevel === "Level 1";
  const isLevelTwo = selectedEstimateLevel === "Level 2";
  const isDetailedEstimateLevel = isLevelOne || isLevelTwo;
  const isLevelOneHeaderComplete = !isDetailedEstimateLevel || areLevelOneHeaderFieldsComplete(formData);
  const isLevelOneServiceEstimateCalculated = isDetailedEstimateLevel &&
    serviceEstimate?.type === "service" &&
    serviceEstimate?.estimateLevel === selectedEstimateLevel;
  const hasDetailedEstimate = isDetailedEstimateLevel && [serviceEstimate, nativeEstimate, reactEstimate].some((estimate) => (
    estimate?.estimateLevel === selectedEstimateLevel
  ));
  const canUseLevelOneEstimateControls = hasDetailedEstimate;
  const hasLevelZeroEstimate = isLevelZero && [serviceEstimate, nativeEstimate, reactEstimate].some((estimate) => (
    estimate?.estimateLevel === "Level 0"
  ));
  const levelZeroEntries = [["service", formData, serviceEstimateConfig, serviceEstimate], ["react", reactFormData, reactEstimateConfig, reactEstimate], ["native", nativeFormData, nativeEstimateConfig, nativeEstimate]].filter(([area]) => selectedChangeTypes[area === "service" ? "Service Changes" : area === "native" ? "Native Change" : "React Change"]);
  const levelZeroRows = isLevelZero ? buildLevelZeroRows(levelZeroEntries) : [];
  const levelZeroCombined = combineTechnologyEffort(levelZeroRows);
  const canSaveLevelZeroEstimate = isLevelZero && Boolean(levelZeroCombined) && Boolean(formData?.changeName?.trim());
  const canPrintLevelZeroEstimate = canSaveLevelZeroEstimate;
  const serviceChangeFields = serviceEstimateConfig ? buildEstimateFields(serviceEstimateConfig) : [];
  const nativeChangeFields = nativeEstimateConfig ? buildEstimateFields(nativeEstimateConfig) : [];
  const reactChangeFields = reactEstimateConfig ? buildEstimateFields(reactEstimateConfig) : [];

  useEffect(() => {
    async function initialise() {
      if (!selectedEstimateLevel) {
        return;
      }

      setError("");

      const [
        serviceConfigResponse,
        nativeConfigResponse,
        reactConfigResponse
      ] = await Promise.all([
        fetch(configUrls.service[selectedEstimateLevel]),
        fetch(configUrls.native[selectedEstimateLevel]),
        fetch(configUrls.react[selectedEstimateLevel])
      ]);

      if (!serviceConfigResponse.ok) {
        throw new Error(`Unable to load the Service Changes ${selectedEstimateLevel} estimate config.`);
      }

      if (!nativeConfigResponse.ok) {
        throw new Error(`Unable to load the Native Change ${selectedEstimateLevel} estimate config.`);
      }

      if (!reactConfigResponse.ok) {
        throw new Error(`Unable to load the React Change ${selectedEstimateLevel} estimate config.`);
      }

      const [loadedServiceConfig, loadedNativeConfig, loadedReactConfig] = await Promise.all([
        serviceConfigResponse.json(),
        nativeConfigResponse.json(),
        reactConfigResponse.json()
      ]);

      setServiceEstimateConfig(loadedServiceConfig);
      setNativeEstimateConfig(loadedNativeConfig);
      setReactEstimateConfig(loadedReactConfig);

      setServiceFormsByLevel((current) => ({
        ...current,
        [selectedEstimateLevel]: {
          ...current[selectedEstimateLevel],
          ...loadedServiceConfig.defaults
        }
      }));

      setNativeFormsByLevel((current) => ({
        ...current,
        [selectedEstimateLevel]: {
          ...current[selectedEstimateLevel],
          ...loadedNativeConfig.defaults
        }
      }));

      setReactFormsByLevel((current) => ({
        ...current,
        [selectedEstimateLevel]: {
          ...current[selectedEstimateLevel],
          ...loadedReactConfig.defaults
        }
      }));
    }

    initialise().catch((initialiseError) => {
      setError(initialiseError.message);
    });
  }, [selectedEstimateLevel]);

  useEffect(() => {
    loadKnownFeatureNames();
  }, []);

  useEffect(() => {
    if (needsOpenedEstimateBaseline && currentScreen === "estimate") {
      setLastSavedEstimateSignature(getEstimatePayloadSignature(buildCurrentEstimatePayload()));
      setNeedsOpenedEstimateBaseline(false);
    }
  }, [needsOpenedEstimateBaseline, currentScreen]);

  useEffect(() => {
    function handleBeforeUnload(event) {
      if (!isCurrentEstimateDirty()) {
        return;
      }

      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [
    selectedEstimateLevel,
    currentScreen,
    formData,
    nativeFormData,
    reactFormData,
    serviceEstimate,
    nativeEstimate,
    reactEstimate,
    selectedChangeTypes,
    detailedPanelCompletion,
    workBreakdownItemsByArea,
    raiddItemsByArea,
    genAiUsageItemsByArea,
    readinessCriteriaByArea,
    estimateGovernanceByLevel,
    lastSavedEstimateSignature,
    hasUnsavedEstimateChanges
  ]);

  useEffect(() => {
    if (currentScreen !== "actuals") {
      return;
    }

    loadActualsPageData();
  }, [currentScreen]);

  useEffect(() => {
    if (!selectedEstimateLevel && currentScreen !== "actuals") {
      return;
    }

    loadRelationshipData();
  }, [selectedEstimateLevel, currentScreen]);

  function updateFormValue(field, value) {
    if (!isLevelZero) setServiceEstimate(null);
    if (hasGeneratedEstimateForCurrentScreen()) {
      setHasUnsavedEstimateChanges(true);
    }
    setServiceFormsByLevel((current) => ({
      ...current,
      [selectedEstimateLevel]: {
        ...current[selectedEstimateLevel],
        [field]: value
      }
    }));
  }

  function updateEstimateMetadataValue(field, value) {
    if (hasGeneratedEstimateForCurrentScreen()) {
      setHasUnsavedEstimateChanges(true);
    }
    setServiceFormsByLevel((current) => ({
      ...current,
      [selectedEstimateLevel]: {
        ...current[selectedEstimateLevel],
        [field]: value
      }
    }));
  }

  function updateNativeFormValue(field, value) {
    if (hasGeneratedEstimateForCurrentScreen()) {
      setHasUnsavedEstimateChanges(true);
    }
    setNativeFormsByLevel((current) => ({
      ...current,
      [selectedEstimateLevel]: {
        ...current[selectedEstimateLevel],
        [field]: value
      }
    }));
  }

  function updateReactFormValue(field, value) {
    if (hasGeneratedEstimateForCurrentScreen()) {
      setHasUnsavedEstimateChanges(true);
    }
    setReactFormsByLevel((current) => ({
      ...current,
      [selectedEstimateLevel]: {
        ...current[selectedEstimateLevel],
        [field]: value
      }
    }));
  }

  function updateEstimateGovernance(field, value) {
    if (hasGeneratedEstimateForCurrentScreen()) {
      setHasUnsavedEstimateChanges(true);
    }
    setEstimateGovernanceByLevel((current) => {
      const nextGovernance = {
        ...(current[selectedEstimateLevel] || defaultEstimateGovernance),
        [field]: value
      };

      if (field === "status" && value !== "Approved at Board") {
        nextGovernance.approvalDate = "";
      }

      return {
        ...current,
        [selectedEstimateLevel]: nextGovernance
      };
    });
  }

  function updateActualsFormValue(field, value) {
    setActualsForm((current) => ({
      ...current,
      [field]: value
    }));
  }

  function resetActualsForm() {
    setActualsForm(defaultActualsForm);
    setEditingActualsId("");
  }

  function readLocalActualsRecords() {
    try {
      return JSON.parse(window.localStorage.getItem(actualsLocalStorageKey) || "[]");
    } catch (storageError) {
      return [];
    }
  }

  function writeLocalActualsRecords(records) {
    window.localStorage.setItem(actualsLocalStorageKey, JSON.stringify(records));
  }

  function buildActualsPayload() {
    return {
      featureName: actualsForm.featureName.trim(),
      featureReference: actualsForm.featureReference.trim(),
      featureLink: actualsForm.featureLink.trim(),
      linkedEstimateId: actualsForm.linkedEstimateId.trim(),
      linkedEstimateLevel: actualsForm.linkedEstimateLevel.trim(),
      linkedEstimateType: actualsForm.linkedEstimateType.trim(),
      changeName: actualsForm.changeName.trim(),
      dpmDigiLink: actualsForm.featureReference.trim(),
      technologyChannel: actualsForm.technologyChannel.trim(),
      technology: actualsForm.technologyChannel.trim(),
      actualsSprints: actualsForm.actualsSprints.trim(),
      numberOfSprints: actualsForm.actualsSprints.trim(),
      numberOfPersonDays: actualsForm.numberOfPersonDays.trim(),
      duration: actualsForm.duration.trim(),
      actualRelease: actualsForm.actualRelease.trim(),
      comments: actualsForm.comments.trim()
    };
  }

  async function loadActualsRecords() {
    setActualsLoading(true);
    setActualsError("");

    try {
      const response = await fetch(`${apiBaseUrl}/api/actuals`);
      if (!response.ok) {
        throw new Error("Unable to load actuals from the server app.");
      }

      const records = await response.json();
      setActualsRecords(records);
    } catch (actualsLoadError) {
      const localRecords = readLocalActualsRecords();
      setActualsRecords(localRecords);
      setActualsError("Server actuals store is unavailable. Showing locally saved actuals only.");
    } finally {
      setActualsLoading(false);
    }
  }

  async function loadActualsPageData() {
    setActualsLoading(true);
    setActualsError("");

    try {
      const [actualsResponse, estimatesResponse] = await Promise.all([
        fetch(`${apiBaseUrl}/api/actuals`),
        fetch(`${apiBaseUrl}/api/estimates`)
      ]);

      if (!actualsResponse.ok) {
        throw new Error("Unable to load actuals from the server app.");
      }

      if (!estimatesResponse.ok) {
        throw new Error("Unable to load saved estimates from the server app.");
      }

      const [records, estimates] = await Promise.all([
        actualsResponse.json(),
        estimatesResponse.json()
      ]);

      setActualsRecords(records);
      setRelationshipActualsRecords(records);
      setActualsLevelTwoEstimates(
        estimates
          .filter((estimate) => estimate.estimateLevel === "Level 2")
          .map((estimate) => ({ ...estimate, storageSource: "server" }))
          .sort(compareSavedEstimateDates)
      );
      setRelationshipSavedEstimates(estimates.map((estimate) => ({ ...estimate, storageSource: "server" })));
    } catch (actualsLoadError) {
      const localRecords = readLocalActualsRecords();
      setActualsRecords(localRecords);
      setActualsLevelTwoEstimates([]);
      setActualsError("Server store is unavailable. Showing locally saved actuals only; Level 2 estimate lookup needs the server app.");
    } finally {
      setActualsLoading(false);
    }
  }

  async function loadRelationshipData() {
    setRelationshipLoading(true);
    setRelationshipError("");

    try {
      const [estimatesResponse, actualsResponse, relationshipsResponse] = await Promise.all([
        fetch(`${apiBaseUrl}/api/estimates`),
        fetch(`${apiBaseUrl}/api/actuals`),
        fetch(`${apiBaseUrl}/api/relationships`)
      ]);

      if (!estimatesResponse.ok || !actualsResponse.ok || !relationshipsResponse.ok) {
        throw new Error("Relationship data needs the server app on port 8080.");
      }

      const [serverEstimates, serverActuals, serverRelationships] = await Promise.all([
        estimatesResponse.json(),
        actualsResponse.json(),
        relationshipsResponse.json()
      ]);
      const combinedEstimates = combineSavedEstimates(
        getLocalLevelZeroEstimates(),
        serverEstimates.map((estimate) => ({ ...estimate, storageSource: "server" }))
      );
      setRelationshipSavedEstimates(combinedEstimates);
      setRelationshipActualsRecords(serverActuals);
      setManualRelationshipRecords(serverRelationships);
    } catch (relationshipLoadError) {
      setRelationshipSavedEstimates(getLocalLevelZeroEstimates());
      setRelationshipActualsRecords(readLocalActualsRecords());
      setManualRelationshipRecords([]);
      setRelationshipError("Relationship view is using local data only. Start the server app to include shared saved estimates and actuals.");
    } finally {
      setRelationshipLoading(false);
    }
  }

  function updateManualRelationshipForm(field, value) {
    setManualRelationshipForm((current) => ({
      ...current,
      [field]: value
    }));
    setManualRelationshipMessage("");
  }

  async function addManualRelationship(event) {
    event.preventDefault();
    const sourceKey = manualRelationshipForm.sourceKey.trim();
    const targetKey = manualRelationshipForm.targetKey.trim();

    if (!sourceKey || !targetKey) {
      setRelationshipError("Choose both items before adding a relationship link.");
      return;
    }

    if (sourceKey === targetKey) {
      setRelationshipError("Choose two different items to create a relationship link.");
      return;
    }

    setRelationshipError("");
    setManualRelationshipMessage("");

    try {
      const response = await fetch(`${apiBaseUrl}/api/relationships`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          sourceKey,
          targetKey,
          relationshipType: "direct",
          notes: manualRelationshipForm.notes.trim()
        })
      });

      if (!response.ok) {
        throw new Error("Unable to save the relationship link. Check the server app is running on port 8080.");
      }

      const savedRelationship = await response.json();
      setManualRelationshipRecords((current) => [savedRelationship, ...current]);
      setManualRelationshipForm(defaultManualRelationshipForm);
      setManualRelationshipMessage("Relationship link added.");
    } catch (relationshipSaveError) {
      setRelationshipError(relationshipSaveError.message);
    }
  }

  async function deleteManualRelationship(relationshipId) {
    const relationship = manualRelationshipRecords.find((record) => record.id === relationshipId);
    const shouldDelete = window.confirm("Remove this relationship link? This cannot be undone.");
    if (!shouldDelete) {
      return;
    }

    setRelationshipError("");
    setManualRelationshipMessage("");

    try {
      const response = await fetch(`${apiBaseUrl}/api/relationships/${relationshipId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Unable to remove the relationship link.");
      }

      setManualRelationshipRecords((current) => current.filter((record) => record.id !== relationshipId));
      setManualRelationshipMessage("Direct relationship removed.");
    } catch (relationshipDeleteError) {
      setRelationshipError(relationshipDeleteError.message);
    }
  }

  function useLevelTwoEstimateForActuals(savedEstimate, estimateType = "") {
    const estimateArea = estimateType || getSavedEstimateOpenArea(savedEstimate);
    const existingActual = findActualRecordForSavedEstimate(savedEstimate, estimateArea, actualsRecords);
    const areaEstimate = savedEstimate.payload?.[estimateArea]?.estimate || {};
    const areaFormData = savedEstimate.payload?.[estimateArea]?.formData || {};
    const serviceFormData = savedEstimate.payload?.service?.formData || {};
    const featureName = getSavedEstimateFeatureName(savedEstimate);
    const featureReference = getSavedEstimateFeatureReference(savedEstimate);
    const featureLink = getSavedEstimateFeatureLink(savedEstimate);
    const estimatedPersonDays = areaEstimate.totalPersonDaysWithInnovation ?? areaEstimate.totalPersonDays;
    const estimatedSprints = areaEstimate.numberOfSprints ?? areaEstimate.sprints ?? (
      Number.isFinite(Number(areaEstimate.totalPersonDays)) && Number.isFinite(Number(areaEstimate.numberOfEngineers))
        ? getPointSprintValue(areaEstimate)
        : ""
    );
    const estimatedDuration = Number.isFinite(Number(areaEstimate.totalPersonDays)) && Number.isFinite(Number(areaEstimate.numberOfEngineers))
      ? formatPointDurationValue(areaEstimate)
      : "";

    setActualsForm({
      ...defaultActualsForm,
      featureName,
      featureReference,
      featureLink,
      linkedEstimateId: savedEstimate.id || "",
      linkedEstimateLevel: savedEstimate.estimateLevel || "Level 2",
      linkedEstimateType: estimateArea,
      changeName: savedEstimate.changeName || areaFormData.changeName || serviceFormData.changeName || "",
      technologyChannel: getEstimateAreaLabel(estimateArea),
      actualsSprints: existingActual ? getActualRecordSprints(existingActual) : formatActualsPrefillNumber(estimatedSprints),
      numberOfPersonDays: existingActual?.numberOfPersonDays || formatActualsPrefillNumber(estimatedPersonDays),
      duration: existingActual?.duration || estimatedDuration,
      actualRelease: existingActual?.actualRelease || areaFormData.releaseTarget || serviceFormData.releaseTarget || "",
      comments: existingActual?.comments || ""
    });
    setEditingActualsId(existingActual?.id || "");
    setActualsMessage(existingActual
      ? `Loaded existing actuals for "${savedEstimate.changeName}".`
      : `Pre-populated actuals from "${savedEstimate.changeName}".`
    );
    setActualsError("");
  }

  async function saveActualsRecord(event) {
    event.preventDefault();
    const payload = buildActualsPayload();

    if (!payload.featureName || !payload.changeName || !payload.featureReference || !payload.technologyChannel || !payload.actualsSprints) {
      setActualsError("Complete Feature Name, Feature Reference, Change Name, Technology, and Number of Sprints before saving.");
      return;
    }

    setActualsLoading(true);
    setActualsError("");
    setActualsMessage("");

    try {
      const response = await fetch(`${apiBaseUrl}/api/actuals${editingActualsId ? `/${editingActualsId}` : ""}`, {
        method: editingActualsId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Unable to save actuals to the server app.");
      }

      const savedRecord = await response.json();
      setActualsRecords((current) => [
        savedRecord,
        ...current.filter((record) => record.id !== savedRecord.id)
      ]);
      setActualsMessage(editingActualsId ? "Actuals updated." : "Actuals saved.");
      resetActualsForm();
    } catch (actualsSaveError) {
      const now = new Date().toISOString();
      const localRecord = {
        ...payload,
        id: editingActualsId || `local-actual-${Date.now()}`,
        createdAt: now,
        updatedAt: now,
        storageSource: "local"
      };
      const nextRecords = [
        localRecord,
        ...actualsRecords.filter((record) => record.id !== localRecord.id)
      ];
      setActualsRecords(nextRecords);
      writeLocalActualsRecords(nextRecords);
      setActualsMessage(editingActualsId ? "Actuals updated locally." : "Actuals saved locally.");
      setActualsError("Server actuals store is unavailable, so this actual was saved locally.");
      resetActualsForm();
    } finally {
      setActualsLoading(false);
    }
  }

  function editActualsRecord(record) {
    setActualsForm({
      featureName: getActualRecordFeatureName(record),
      featureReference: getActualRecordFeatureReference(record),
      featureLink: getActualRecordFeatureLink(record),
      linkedEstimateId: record.linkedEstimateId || "",
      linkedEstimateLevel: record.linkedEstimateLevel || "",
      linkedEstimateType: record.linkedEstimateType || "",
      changeName: getActualRecordChangeName(record),
      technologyChannel: getActualRecordTechnology(record),
      actualsSprints: getActualRecordSprints(record),
      numberOfPersonDays: record.numberOfPersonDays || "",
      duration: record.duration || "",
      actualRelease: record.actualRelease || "",
      comments: record.comments || ""
    });
    setEditingActualsId(record.id);
    setActualsMessage("");
    setActualsError("");
  }

  async function deleteActualsRecord(recordId) {
    const recordToDelete = actualsRecords.find((record) => record.id === recordId);
    const actualsName = getActualRecordChangeName(recordToDelete) || getActualRecordFeatureName(recordToDelete) || "this actuals record";
    const shouldDelete = window.confirm(`Delete "${actualsName}" from Saved Actuals? This cannot be undone.`);
    if (!shouldDelete) {
      return;
    }

    setActualsLoading(true);
    setActualsError("");
    setActualsMessage("");

    try {
      const response = await fetch(`${apiBaseUrl}/api/actuals/${recordId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Unable to delete actuals from the server app.");
      }

      setActualsRecords((current) => current.filter((record) => record.id !== recordId));
      if (editingActualsId === recordId) {
        resetActualsForm();
      }
      setActualsMessage("Actuals deleted.");
    } catch (actualsDeleteError) {
      const nextRecords = actualsRecords.filter((record) => record.id !== recordId);
      setActualsRecords(nextRecords);
      writeLocalActualsRecords(nextRecords);
      if (editingActualsId === recordId) {
        resetActualsForm();
      }
      setActualsError("Server actuals store is unavailable, so the local record list was updated only.");
    } finally {
      setActualsLoading(false);
    }
  }

  function toggleChangeType(label) {
    setSelectedChangeTypes((current) => ({
      ...current,
      [label]: !current[label]
    }));
  }

  function calculateSelectedLevelZero() {
    setError("");
    try {
      if (!levelZeroEntries.length) throw new Error("Select at least one technology to estimate.");
      const results = levelZeroEntries.map(([area, values, config]) => {
        try { return [area, calculateEstimate(area, values, config, "Level 0", formData.changeName)]; }
        catch (error) { throw new Error(`${getEstimateTypeLabel(area)}: ${error.message}`); }
      });
      // Commit only after every selected calculation succeeds.
      for (const [area, result] of results) {
        if (area === "service") setServiceEstimate(result);
        if (area === "react") setReactEstimate(result);
        if (area === "native") setNativeEstimate(result);
      }
      setHasUnsavedEstimateChanges(true);
    } catch (error) { setError(error.message); }
  }

  async function loadKnownFeatureNames() {
    try {
      const localEstimates = getLocalLevelZeroEstimates();
      const response = await fetch(`${apiBaseUrl}/api/estimates`);
      if (!response.ok) {
        throw new Error("Unable to load saved estimates.");
      }

      const serverEstimates = await response.json();
      setKnownFeatureNames(extractFeatureNames([...localEstimates, ...serverEstimates]));
      setKnownFeatures(extractFeatureChoices([...localEstimates, ...serverEstimates]));
    } catch {
      setKnownFeatureNames(extractFeatureNames(getLocalLevelZeroEstimates()));
      setKnownFeatures(extractFeatureChoices(getLocalLevelZeroEstimates()));
    }
  }

  function updateFeatureName(value) {
    updateEstimateMetadataValue("featureName", value);
  }

  function createFeatureName() { setCreatingFeature(true); }
  function completeNewFeature(feature) {
    updateFeatureName(feature.name);
    updateEstimateMetadataValue("featureReference", feature.reference);
    updateEstimateMetadataValue("featureLink", feature.link);
    updateEstimateMetadataValue("featureNotes", feature.notes);
    setKnownFeatures(current => [...current, feature]);
    setKnownFeatureNames(current => mergeFeatureNames(current, [feature.name]));
    setCreatingFeature(false);
  }

  function editSelectedFeatureName() {
    const currentFeatureName = (formData?.featureName || "").trim();
    if (!currentFeatureName) {
      return;
    }

    const updatedFeatureName = window.prompt("Edit Feature Name", currentFeatureName);
    if (!updatedFeatureName || !updatedFeatureName.trim()) {
      return;
    }

    const trimmedFeatureName = updatedFeatureName.trim();
    updateFeatureName(trimmedFeatureName);
    setKnownFeatureNames((current) => mergeFeatureNames(
      current.filter((featureName) => featureName !== currentFeatureName),
      [trimmedFeatureName]
    ));
  }

  async function loadLevelZeroSavedEstimates(nextModalMode = "") {
    if (nextModalMode) {
      setLevelZeroModalMode(nextModalMode);
      setSavedEstimateTypeFilter("");
      setSavedEstimateSearchTerm("");
    }

    setLevelZeroEstimatesLoading(true);
    setLevelZeroEstimateError("");
    setError("");

    try {
      const localEstimates = getLocalLevelZeroEstimates();
      const response = await fetch(`${apiBaseUrl}/api/estimates`);
      if (!response.ok) {
        throw new Error("Unable to load saved Level 0 estimates. Check the server app is running on port 8080.");
      }

      const estimates = await response.json();
      const serverEstimates = estimates
        .filter((estimate) => estimate.estimateLevel === "Level 0")
        .map((estimate) => ({ ...estimate, storageSource: "server" }));
      const levelZeroEstimates = mergeLevelZeroSavedEstimates(localEstimates, serverEstimates);
      setLevelZeroSavedEstimates(levelZeroEstimates);
      setKnownFeatureNames(extractFeatureNames([...localEstimates, ...estimates]));
    } catch (loadError) {
      const localEstimates = getLocalLevelZeroEstimates();
      setLevelZeroSavedEstimates(localEstimates);
      setKnownFeatureNames(extractFeatureNames(localEstimates));
      setLevelZeroEstimateError(localEstimates.length
        ? "Showing locally saved Level 0 estimates. Start the server app to show server-saved estimates too."
        : loadError.message
      );
    } finally {
      setLevelZeroEstimatesLoading(false);
    }
  }

  async function handleSaveLevelZeroEstimate() {
    if (!canSaveLevelZeroEstimate) {
      return;
    }

    await saveCurrentEstimate({ userInitiated: true });
  }

  function handleOpenLevelZeroEstimate(savedEstimate, selectedEstimateType = "") {
    const payload = savedEstimate.payload || {};
    const targetLevel = savedEstimate.estimateLevel || "Level 0";
    const targetEstimateArea = getSavedEstimateOpenArea(savedEstimate, selectedEstimateType);

    setServiceFormsByLevel((current) => ({
      ...current,
      [targetLevel]: {
        ...current[targetLevel],
        ...(payload.service?.formData || {}),
        ...(targetLevel === "Level 0" ? { screenCounts: getAreaComplexityCounts(payload.service?.formData || {}, "service") } : {}),
        changeName: savedEstimate.changeName || payload.service?.formData?.changeName || current[targetLevel].changeName,
        featureName: getSavedEstimateFeatureName(savedEstimate),
        featureReference: getSavedEstimateFeatureReference(savedEstimate),
        featureLink: getSavedEstimateFeatureLink(savedEstimate),
        fy: payload.service?.formData?.fy || "",
        portfolio: payload.service?.formData?.portfolio || "",
        prioritised: payload.service?.formData?.prioritised || "",
        featureNotes: getSavedEstimateFeatureNotes(savedEstimate)
      }
    }));
    setNativeFormsByLevel((current) => ({
      ...current,
      [targetLevel]: {
        ...current[targetLevel],
        ...(payload.native?.formData || {}),
        ...(targetLevel === "Level 0" ? { screenCounts: getAreaComplexityCounts(payload.native?.formData || {}, "native") } : {})
      }
    }));
    setReactFormsByLevel((current) => ({
      ...current,
      [targetLevel]: {
        ...current[targetLevel],
        ...(payload.react?.formData || {}),
        ...(targetLevel === "Level 0" ? { screenCounts: getReactScreenCounts(payload.react?.formData || {}) } : {})
      }
    }));
    setServiceEstimate(payload.service?.estimate || null);
    setNativeEstimate(payload.native?.estimate || null);
    setReactEstimate(payload.react?.estimate || null);
    setWorkBreakdownItemsByArea((current) => ({
      ...current,
      service: payload.service?.workBreakdownItems || current.service,
      react: payload.react?.workBreakdownItems || current.react,
      native: payload.native?.workBreakdownItems || current.native
    }));
    setRaiddItemsByArea((current) => ({
      ...current,
      service: payload.service?.raiddItems || current.service,
      react: payload.react?.raiddItems || current.react,
      native: payload.native?.raiddItems || current.native
    }));
    setGenAiUsageItemsByArea((current) => ({
      ...current,
      service: payload.service?.genAiUsageItems || current.service,
      react: payload.react?.genAiUsageItems || current.react,
      native: payload.native?.genAiUsageItems || current.native
    }));
    setReadinessCriteriaByArea((current) => ({
      ...current,
      service: payload.service?.readinessCriteria || current.service,
      react: payload.react?.readinessCriteria || current.react,
      native: payload.native?.readinessCriteria || current.native
    }));
    setDetailedPanelCompletion((current) => ({
      ...current,
      service: payload.service?.panelCompletion || current.service,
      react: payload.react?.panelCompletion || current.react,
      native: payload.native?.panelCompletion || current.native
    }));
    setEstimateGovernanceByLevel((current) => ({
      ...current,
      [targetLevel]: {
        ...defaultEstimateGovernance,
        ...(payload.governance || payload.estimateGovernance || {})
      }
    }));
    setSelectedChangeTypes({
      "Service Changes": Boolean(payload.selectedChangeTypes?.["Service Changes"] ?? payload.service?.estimate),
      "Native Change": Boolean(payload.selectedChangeTypes?.["Native Change"] ?? payload.native?.estimate),
      "React Change": Boolean(payload.selectedChangeTypes?.["React Change"] ?? payload.react?.estimate)
    });
    setSelectedEstimateLevel(targetLevel);
    if (targetLevel !== "Level 0") {
      setActiveLevelOneTab(targetEstimateArea);
    }
    setActiveSavedEstimateId(savedEstimate.id || "");
    setActiveSavedEstimateStorageSource(savedEstimate.storageSource || "server");
    setLastSavedEstimateSignature(getEstimatePayloadSignature(payload));
    setNeedsOpenedEstimateBaseline(true);
    setHasUnsavedEstimateChanges(false);
    setLevelZeroModalMode("");
    setLevelZeroSaveMessage(`Opened ${savedEstimate.changeName}.`);
    setKnownFeatureNames((current) => mergeFeatureNames(current, [getSavedEstimateFeatureName(savedEstimate)]));
    setCurrentScreen("estimate");
  }

  function progressToNextEstimateLevel(changeName) {
    progressToEstimateLevel("Level 1", changeName);
  }

  function progressToSpecificEstimateLevel(nextLevel, changeName) {
    setServiceFormsByLevel((current) => ({
      ...current,
      [nextLevel]: {
        ...current[nextLevel],
        changeName: changeName || current[nextLevel].changeName
      }
    }));
    setSelectedEstimateLevel(nextLevel);
    setActiveLevelOneTab("service");
    setCurrentScreen("estimate");
  }

  async function loadSavedEstimatesByLevel(estimateLevel, modalMode = "all") {
    setLevelZeroModalMode(modalMode);
    setSavedEstimateTypeFilter("");
    setAdminEstimateLevelFilter("");
    setSavedEstimateSearchTerm("");
    setLevelZeroEstimatesLoading(true);
    setLevelZeroEstimateError("");

    try {
      const response = await fetch(`${apiBaseUrl}/api/estimates`);
      if (!response.ok) {
        throw new Error(`Unable to load saved ${estimateLevel} estimates.`);
      }

      const estimates = await response.json();
      setKnownFeatureNames(extractFeatureNames(estimates));
      setLevelZeroSavedEstimates(estimates
        .filter((estimate) => estimate.estimateLevel === estimateLevel)
        .map((estimate) => ({ ...estimate, storageSource: "server" }))
        .sort(compareSavedEstimateDates)
      );
    } catch (loadError) {
      setLevelZeroSavedEstimates([]);
      setLevelZeroEstimateError(loadError.message);
    } finally {
      setLevelZeroEstimatesLoading(false);
    }
  }

  async function loadEstimateAdminEstimates(modalMode = "admin-open") {
    setLevelZeroModalMode(modalMode);
    setAdminConnectionMessage("");
    setSavedEstimateTypeFilter("");
    setAdminEstimateLevelFilter("");
    setSavedEstimateSearchTerm("");
    setAdminTableMessage("");
    setLevelZeroEstimatesLoading(true);
    setLevelZeroEstimateError("");

    try {
      const [estimatesResponse, actualsResponse, relationshipsResponse] = await Promise.all([
        fetch(`${apiBaseUrl}/api/estimates`),
        fetch(`${apiBaseUrl}/api/actuals`).catch(() => null),
        fetch(`${apiBaseUrl}/api/relationships`).catch(() => null)
      ]);
      if (!estimatesResponse.ok) {
        throw new Error("Unable to load saved estimates. Check the server app is running on port 8080.");
      }

      const serverEstimates = (await estimatesResponse.json()).map((estimate) => ({
        ...estimate,
        storageSource: "server"
      }));
      const combinedEstimates = combineSavedEstimates(getLocalLevelZeroEstimates(), serverEstimates);
      setLevelZeroSavedEstimates(combinedEstimates);
      setRelationshipSavedEstimates(combinedEstimates);
      if (actualsResponse?.ok) {
        const actuals = await actualsResponse.json();
        setRelationshipActualsRecords(actuals);
        setActualsRecords(actuals);
      }
      if (relationshipsResponse?.ok) {
        setManualRelationshipRecords(await relationshipsResponse.json());
      }
      if (!actualsResponse?.ok) { setRelationshipActualsRecords([]); setAdminConnectionMessage("Estimates loaded, but actuals could not be loaded. Retry the connection."); }
      setKnownFeatureNames(extractFeatureNames(combinedEstimates));
    } catch (loadError) {
      const localEstimates = getLocalLevelZeroEstimates();
      setLevelZeroSavedEstimates(localEstimates);
      setRelationshipActualsRecords([]);
      setKnownFeatureNames(extractFeatureNames(localEstimates));
      setLevelZeroEstimateError(localEstimates.length
        ? "Saved-estimate server unavailable. Showing only browser-saved estimates. Start the backend and retry."
        : "Saved-estimate server unavailable. Start the backend and retry to load your saved estimates."
      );
    } finally {
      setLevelZeroEstimatesLoading(false);
    }
  }

  function requestEstimateAdminAccess(modalMode = "admin-open") {
    if (modalMode !== "admin-table") {
      loadEstimateAdminEstimates(modalMode);
      return;
    }

    if (isAdminAuthenticated) {
      setAdminTableTab("Level 0");
      loadEstimateAdminEstimates(modalMode);
      return;
    }

    setPendingAdminModalMode(modalMode);
    setAdminPasscodeInput("");
    setAdminLoginError("");
    setLevelZeroModalMode("admin-login");
  }

  function submitAdminLogin(event) {
    event.preventDefault();

    if (adminPasscodeInput !== adminConsolePasscode) {
      setAdminLoginError("Incorrect passcode. Please try again.");
      return;
    }

    const targetModalMode = pendingAdminModalMode || "admin-open";
    setIsAdminAuthenticated(true);
    setAdminPasscodeInput("");
    setAdminLoginError("");
    setPendingAdminModalMode("");
    if (targetModalMode === "admin-table") {
      setAdminTableTab("Level 0");
    }
    loadEstimateAdminEstimates(targetModalMode);
  }

  function closeEstimateAdminModal() {
    setAdminTableFinancialYear("all");
    setLevelZeroModalMode("");
    setSavedEstimateTypeFilter("");
    setAdminEstimateLevelFilter("");
    setAdminTableMessage("");
    setPendingAdminModalMode("");
    setAdminPasscodeInput("");
    setAdminLoginError("");
  }

  async function handleDeleteLevelZeroEstimate(savedEstimateId) {
    setError("");
    setLevelZeroEstimateError("");

    if (!isAdminAuthenticated || (levelZeroModalMode !== "admin-table" && currentScreen !== "admin-workspace")) {
      setLevelZeroEstimateError("Only logged-in Edit Estimate Table users can delete estimates.");
      return;
    }

    const savedEstimate = levelZeroSavedEstimates.find((estimate) => estimate.id === savedEstimateId);
    const estimateName = savedEstimate?.changeName || "this estimate";
    const shouldDelete = window.confirm(`Delete "${estimateName}" from saved estimates? This cannot be undone.`);
    if (!shouldDelete) {
      return;
    }

    if (savedEstimate?.storageSource === "local") {
      deleteLocalLevelZeroEstimate(savedEstimateId);
      await loadEstimateAdminEstimates(levelZeroModalMode);
      return;
    }

    try {
      const response = await fetch(`${apiBaseUrl}/api/estimates/${savedEstimateId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Unable to delete the saved estimate.");
      }

      if (levelZeroModalMode.startsWith("admin-")) {
        await loadEstimateAdminEstimates(levelZeroModalMode);
      } else if (selectedEstimateLevel === "Level 0") {
        await loadLevelZeroSavedEstimates();
      } else {
        await loadSavedEstimatesByLevel(selectedEstimateLevel, levelZeroModalMode || "all");
      }
    } catch (deleteError) {
      setLevelZeroEstimateError(deleteError.message);
      setError(deleteError.message);
    }
  }

  function updateAdminEstimateField(estimateId, fieldName, value) {
    setAdminTableMessage("");
    setLevelZeroSavedEstimates((current) => current.map((estimate) => {
      if (estimate.id !== estimateId) {
        return estimate;
      }

      if (fieldName === "payloadJson") {
        return {
          ...estimate,
          adminPayloadJson: value,
          adminPayloadJsonError: ""
        };
      }

      return {
        ...estimate,
        [fieldName]: value
      };
    }));
  }

  function updateAdminActualField(actualId, fieldName, value) {
    setAdminTableMessage("");
    const updateRecord = (record) => record.id === actualId
      ? {
        ...record,
        [fieldName]: value,
        ...(fieldName === "technologyChannel" ? { technology: value } : {}),
        ...(fieldName === "numberOfSprints" ? { actualsSprints: value } : {}),
        ...(fieldName === "featureReference" ? { dpmDigiLink: value } : {})
      }
      : record;

    setRelationshipActualsRecords((current) => current.map(updateRecord));
    setActualsRecords((current) => current.map(updateRecord));
  }

  function updateAdminRelationshipField(relationshipId, fieldName, value) {
    setAdminTableMessage("");
    setManualRelationshipRecords((current) => current.map((relationship) => relationship.id === relationshipId
      ? {
        ...relationship,
        [fieldName]: value
      }
      : relationship
    ));
  }

  async function saveAdminDetails(estimate, draft) {
    if (!isAdminAuthenticated) throw new Error("Unlock editing before saving details.");
    if (!draft.changeName.trim()) throw new Error("Change Name is required.");
    const fields = Object.fromEntries(Object.entries(draft).map(([key, value]) => [key, String(value).trim()]));
    const payload = { ...estimate.payload, ...fields,
      service: { ...estimate.payload?.service, formData: { ...estimate.payload?.service?.formData, ...fields } }
    };
    const body = { changeName: fields.changeName, featureName: fields.featureName, featureReference: fields.featureReference,
      featureLink: fields.featureLink, featureNotes: fields.featureNotes, estimateLevel: estimate.estimateLevel, payload };
    let updated;
    if (estimate.storageSource === "local") {
      updated = { ...estimate, ...body, updatedAt: new Date().toISOString() };
      window.localStorage.setItem(levelZeroLocalStorageKey, JSON.stringify(getLocalLevelZeroEstimates().map(item => item.id === estimate.id ? updated : item)));
    } else {
      const response = await fetch(`${apiBaseUrl}/api/estimates/${estimate.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!response.ok) throw new Error("Unable to save details. Your changes are still in this form; retry when the server is available.");
      updated = { ...await response.json(), storageSource: "server" };
    }
    setLevelZeroSavedEstimates(current => current.map(item => item.id === estimate.id ? updated : item));
    setRelationshipSavedEstimates(current => current.map(item => item.id === estimate.id ? updated : item));
    setKnownFeatureNames(current => mergeFeatureNames(current, [fields.featureName]));
    setAdminTableMessage(`Updated "${updated.changeName}".`);
  }

  async function saveAdminEstimateRow(estimateId) {
    const estimate = levelZeroSavedEstimates.find((item) => item.id === estimateId);
    if (!estimate) {
      return;
    }

    let payload = estimate.payload || {};
    const payloadJson = estimate.adminPayloadJson;
    if (payloadJson !== undefined) {
      try {
        payload = JSON.parse(payloadJson || "{}");
      } catch (parseError) {
        setLevelZeroSavedEstimates((current) => current.map((item) => item.id === estimateId
          ? { ...item, adminPayloadJsonError: "Payload JSON is not valid. Fix it before saving." }
          : item
        ));
        setAdminTableMessage("");
        return;
      }
    }

    if (!String(estimate.changeName || "").trim()) {
      setAdminTableMessage("Change Name is required before saving an estimate row.");
      return;
    }

    if (estimate.storageSource === "local") {
      try {
        const updated = { ...estimate, payload, updatedAt: new Date().toISOString() };
        delete updated.adminPayloadJson;
        delete updated.adminPayloadJsonError;
        window.localStorage.setItem(levelZeroLocalStorageKey, JSON.stringify(getLocalLevelZeroEstimates().map(item => item.id === estimateId ? updated : item)));
        setLevelZeroSavedEstimates(current => current.map(item => item.id === estimateId ? updated : item));
        setRelationshipSavedEstimates(current => current.map(item => item.id === estimateId ? updated : item));
        setAdminTableMessage(`Updated "${updated.changeName}" in this browser.`);
      } catch (error) { setLevelZeroEstimateError(error.message); }
      return;
    }

    setLevelZeroEstimatesLoading(true);
    setLevelZeroEstimateError("");
    setAdminTableMessage("");

    try {
      const response = await fetch(`${apiBaseUrl}/api/estimates/${estimateId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          changeName: estimate.changeName,
          featureName: estimate.featureName || "",
          featureReference: estimate.featureReference || "",
          featureLink: estimate.featureLink || "",
          featureNotes: estimate.featureNotes || "",
          estimateLevel: estimate.estimateLevel,
          payload
        })
      });

      if (!response.ok) {
        throw new Error("Unable to update this estimate row.");
      }

      const updatedEstimate = {
        ...(await response.json()),
        storageSource: "server"
      };
      setLevelZeroSavedEstimates((current) => current.map((item) => item.id === estimateId
        ? updatedEstimate
        : item
      ));
      setRelationshipSavedEstimates((current) => current.map((item) => item.id === estimateId
        ? updatedEstimate
        : item
      ));
      setKnownFeatureNames((current) => mergeFeatureNames(current, [getSavedEstimateFeatureName(updatedEstimate)]));
      setAdminTableMessage(`Updated "${updatedEstimate.changeName}".`);
    } catch (saveError) {
      setLevelZeroEstimateError(saveError.message);
    } finally {
      setLevelZeroEstimatesLoading(false);
    }
  }

  async function saveAdminActualRow(actualId) {
    const actualRecord = relationshipActualsRecords.find((record) => record.id === actualId);
    if (!actualRecord) {
      return;
    }

    if (!String(getActualRecordFeatureName(actualRecord)).trim() ||
        !String(getActualRecordChangeName(actualRecord)).trim() ||
        !String(getActualRecordTechnology(actualRecord)).trim() ||
        !String(getActualRecordSprints(actualRecord)).trim()) {
      setAdminTableMessage("Feature Name, Change Name, Technology, and Number of Sprints are required before saving an Actuals row.");
      return;
    }

    setLevelZeroEstimatesLoading(true);
    setLevelZeroEstimateError("");
    setAdminTableMessage("");

    try {
      const response = await fetch(`${apiBaseUrl}/api/actuals/${actualId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          serialNumber: actualRecord.serialNumber || "",
          featureName: getActualRecordFeatureName(actualRecord),
          featureReference: getActualRecordFeatureReference(actualRecord),
          featureLink: getActualRecordFeatureLink(actualRecord),
          linkedEstimateId: actualRecord.linkedEstimateId || "",
          linkedEstimateLevel: actualRecord.linkedEstimateLevel || "",
          linkedEstimateType: actualRecord.linkedEstimateType || "",
          changeName: getActualRecordChangeName(actualRecord),
          dpmDigiLink: getActualRecordFeatureReference(actualRecord),
          description: getActualRecordChangeName(actualRecord),
          technologyChannel: getActualRecordTechnology(actualRecord),
          technology: getActualRecordTechnology(actualRecord),
          actualsSprints: getActualRecordSprints(actualRecord),
          numberOfSprints: getActualRecordSprints(actualRecord),
          numberOfPersonDays: actualRecord.numberOfPersonDays || "",
          duration: actualRecord.duration || "",
          actualRelease: actualRecord.actualRelease || "",
          comments: actualRecord.comments || ""
        })
      });

      if (!response.ok) {
        throw new Error("Unable to update this Actuals row.");
      }

      const updatedActual = await response.json();
      setRelationshipActualsRecords((current) => current.map((record) => record.id === actualId ? updatedActual : record));
      setActualsRecords((current) => current.map((record) => record.id === actualId ? updatedActual : record));
      setAdminTableMessage(`Updated actuals for "${getActualRecordChangeName(updatedActual)}".`);
    } catch (saveError) {
      setLevelZeroEstimateError(saveError.message);
    } finally {
      setLevelZeroEstimatesLoading(false);
    }
  }

  async function saveAdminRelationshipRow(relationshipId) {
    const relationship = manualRelationshipRecords.find((record) => record.id === relationshipId);
    if (!relationship) {
      return;
    }

    if (!relationship.sourceKey || !relationship.targetKey) {
      setAdminTableMessage("Choose both linked items before saving a relationship row.");
      return;
    }

    if (relationship.sourceKey === relationship.targetKey) {
      setAdminTableMessage("A relationship must link two different records.");
      return;
    }

    setLevelZeroEstimatesLoading(true);
    setLevelZeroEstimateError("");
    setAdminTableMessage("");

    try {
      const response = await fetch(`${apiBaseUrl}/api/relationships/${relationshipId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          sourceKey: relationship.sourceKey,
          targetKey: relationship.targetKey,
          relationshipType: "direct",
          notes: relationship.notes || ""
        })
      });

      if (!response.ok) {
        throw new Error("Unable to update this relationship row.");
      }

      const updatedRelationship = await response.json();
      setManualRelationshipRecords((current) => current.map((record) => record.id === relationshipId
        ? updatedRelationship
        : record
      ));
      setAdminTableMessage("Relationship link updated.");
    } catch (saveError) {
      setLevelZeroEstimateError(saveError.message);
    } finally {
      setLevelZeroEstimatesLoading(false);
    }
  }

  function clearEstimateForArea(area) {
    if (area === "service") {
      setServiceEstimate(null);
    } else if (area === "react") {
      setReactEstimate(null);
    } else if (area === "native") {
      setNativeEstimate(null);
    }
  }

  function setActiveDetailPanel(area, panelKey) {
    setActiveDetailedPanels((current) => ({
      ...current,
      [area]: panelKey
    }));
  }

  function setActiveServicePanel(panelKey) {
    setActiveDetailPanel("service", panelKey);
  }

  function setEditingIdForArea(setter, area, value) {
    setter((current) => ({
      ...current,
      [area]: typeof value === "function" ? value(current[area]) : value
    }));
  }

  function setEditingServiceWorkBreakdownItemId(value) {
    setEditingIdForArea(setEditingWorkBreakdownItemIds, "service", value);
  }

  function setEditingRaiddItemId(value) {
    setEditingIdForArea(setEditingRaiddItemIds, "service", value);
  }

  function setEditingGenAiUsageItemId(value) {
    setEditingIdForArea(setEditingGenAiUsageItemIds, "service", value);
  }

  function markDetailPanelComplete(area, panelKey) {
    setDetailedPanelCompletion((current) => ({
      ...current,
      [area]: {
        ...current[area],
        [panelKey]: true
      }
    }));
  }

  function markServicePanelComplete(panelKey) {
    markDetailPanelComplete("service", panelKey);
  }

  function addWorkBreakdownItem(area) {
    clearEstimateForArea(area);
    const id = `${Date.now()}-${Math.random()}`;

    setWorkBreakdownItemsByArea((current) => ({
      ...current,
      [area]: [
        ...current[area],
        {
          id,
          description: "",
          type: area === "service" ? "Gateway" : "New Component",
          change: "New",
          complexity: "Very Simple"
        }
      ]
    }));
    setEditingWorkBreakdownItemIds((current) => ({ ...current, [area]: id }));
  }

  function addServiceWorkBreakdownItem() {
    addWorkBreakdownItem("service");
  }

  function updateWorkBreakdownItem(area, id, field, value) {
    clearEstimateForArea(area);
    setWorkBreakdownItemsByArea((current) => ({
      ...current,
      [area]: current[area].map((item) => (
        item.id === id ? { ...item, [field]: value } : item
      ))
    }));
  }

  function updateServiceWorkBreakdownItem(id, field, value) {
    updateWorkBreakdownItem("service", id, field, value);
  }

  function removeWorkBreakdownItem(area, id) {
    clearEstimateForArea(area);
    setWorkBreakdownItemsByArea((current) => ({
      ...current,
      [area]: current[area].filter((item) => item.id !== id)
    }));
    setEditingWorkBreakdownItemIds((current) => ({
      ...current,
      [area]: current[area] === id ? "" : current[area]
    }));
  }

  function removeServiceWorkBreakdownItem(id) {
    removeWorkBreakdownItem("service", id);
  }

  function addRaiddItemForArea(area) {
    const id = `${Date.now()}-${Math.random()}`;

    setRaiddItemsByArea((current) => {
      const nextNumber = current[area].reduce((max, item) => Math.max(max, item.number), 0) + 1;

      return {
        ...current,
        [area]: [
          ...current[area],
          {
            id,
            number: nextNumber,
            type: "Risk",
            description: "",
            impact: "",
            likelihood: "Low",
            owner: "",
            impactDate: ""
          }
        ]
      };
    });
    setEditingRaiddItemIds((current) => ({ ...current, [area]: id }));
  }

  function addRaiddItem() {
    addRaiddItemForArea("service");
  }

  function updateRaiddItemForArea(area, id, field, value) {
    setRaiddItemsByArea((current) => ({
      ...current,
      [area]: current[area].map((item) => (
        item.id === id ? { ...item, [field]: value } : item
      ))
    }));
  }

  function updateRaiddItem(id, field, value) {
    updateRaiddItemForArea("service", id, field, value);
  }

  function removeRaiddItemForArea(area, id) {
    setRaiddItemsByArea((current) => ({
      ...current,
      [area]: current[area].filter((item) => item.id !== id)
    }));
    setEditingRaiddItemIds((current) => ({
      ...current,
      [area]: current[area] === id ? "" : current[area]
    }));
  }

  function removeRaiddItem(id) {
    removeRaiddItemForArea("service", id);
  }

  function addGenAiUsageItemForArea(area) {
    const id = `${Date.now()}-${Math.random()}`;

    setGenAiUsageItemsByArea((current) => ({
      ...current,
      [area]: [
        ...current[area],
        {
          id,
          category: "Dev/Test Activity",
          activity: "",
          tool: "",
          efficiencyGain: "N/A",
          isUsed: false
        }
      ]
    }));
    setEditingGenAiUsageItemIds((current) => ({ ...current, [area]: id }));
  }

  function addGenAiUsageItem() {
    addGenAiUsageItemForArea("service");
  }

  function updateGenAiUsageItemForArea(area, id, field, value) {
    setGenAiUsageItemsByArea((current) => ({
      ...current,
      [area]: current[area].map((item) => (
        item.id === id ? { ...item, [field]: value } : item
      ))
    }));
  }

  function updateGenAiUsageItem(id, field, value) {
    updateGenAiUsageItemForArea("service", id, field, value);
  }

  function removeGenAiUsageItemForArea(area, id) {
    setGenAiUsageItemsByArea((current) => ({
      ...current,
      [area]: current[area].filter((item) => item.id !== id)
    }));
    setEditingGenAiUsageItemIds((current) => ({
      ...current,
      [area]: current[area] === id ? "" : current[area]
    }));
  }

  function removeGenAiUsageItem(id) {
    removeGenAiUsageItemForArea("service", id);
  }

  function updateReadinessCriteriaForArea(area, key, field, value) {
    setReadinessCriteriaByArea((current) => ({
      ...current,
      [area]: current[area].map((item) => (
        item.key === key ? { ...item, [field]: value } : item
      ))
    }));
  }

  function updateReadinessCriteria(key, field, value) {
    updateReadinessCriteriaForArea("service", key, field, value);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!isDetailedEstimateLevel && !isServiceChangeEnabled) {
      return;
    }

    if (isDetailedEstimateLevel && !areLevelOneHeaderFieldsComplete(formData)) {
      setError("Complete Change Name, Estimate Completed by, Team Allocation, Target Sprints, Release Target, Overview, and Scope before calculating the Service estimate.");
      return;
    }

    if (isDetailedEstimateLevel && !areServicePanelsComplete(servicePanelCompletion)) {
      setError("Complete Work Breakdown, RAIDD, Gen AI Usage, and Readiness Criteria before calculating the Service estimate.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const nextEstimate = calculateEstimate(
        "service",
        isDetailedEstimateLevel ? getServiceFormDataForEstimate(formData, serviceWorkBreakdownItems) : formData,
        serviceEstimateConfig,
        selectedEstimateLevel
      );
      setServiceEstimate(nextEstimate);
      setHasUnsavedEstimateChanges(true);
    } catch (calculationError) {
      setError(calculationError.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleNativeSubmit(event) {
    event.preventDefault();
    if (!isDetailedEstimateLevel && !isNativeChangeEnabled) {
      return;
    }

    if (isDetailedEstimateLevel && !areLevelOneHeaderFieldsComplete(formData)) {
      setError("Complete Change Name, Estimate Completed by, Team Allocation, Target Sprints, Release Target, Overview, and Scope before calculating the Native estimate.");
      return;
    }

    if (isDetailedEstimateLevel && !areServicePanelsComplete(detailedPanelCompletion.native)) {
      setError("Complete Work Breakdown, RAIDD, Gen AI Usage, and Readiness Criteria before calculating the Native estimate.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const nextEstimate = calculateEstimate(
        "native",
        isDetailedEstimateLevel
          ? {
            ...nativeFormData,
            nativeScreens: Math.max(1, workBreakdownItemsByArea.native.length)
          }
          : nativeFormData,
        nativeEstimateConfig,
        selectedEstimateLevel,
        formData.changeName
      );
      setNativeEstimate(nextEstimate);
      setHasUnsavedEstimateChanges(true);
    } catch (calculationError) {
      setError(calculationError.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleReactSubmit(event) {
    event.preventDefault();
    if (!isDetailedEstimateLevel && !isReactChangeEnabled) {
      return;
    }

    if (isDetailedEstimateLevel && !areLevelOneHeaderFieldsComplete(formData)) {
      setError("Complete Change Name, Estimate Completed by, Team Allocation, Target Sprints, Release Target, Overview, and Scope before calculating the React estimate.");
      return;
    }

    if (isDetailedEstimateLevel && !areServicePanelsComplete(detailedPanelCompletion.react)) {
      setError("Complete Work Breakdown, RAIDD, Gen AI Usage, and Readiness Criteria before calculating the React estimate.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const nextEstimate = calculateEstimate(
        "react",
        isDetailedEstimateLevel
          ? {
            ...reactFormData,
            reactScreens: Math.max(1, workBreakdownItemsByArea.react.length)
          }
          : reactFormData,
        reactEstimateConfig,
        selectedEstimateLevel,
        formData.changeName
      );
      setReactEstimate(nextEstimate);
      setHasUnsavedEstimateChanges(true);
    } catch (calculationError) {
      setError(calculationError.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAiReview(estimate) {
    const reviewKey = getEstimateReviewKey(estimate);
    setAiReviewLoadingKey(reviewKey);
    setAiReviewErrors((current) => ({ ...current, [reviewKey]: "" }));

    try {
      const response = await fetch(`${apiBaseUrl}/api/ai/estimate-review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          changeName: estimate.changeName,
          estimateLevel: estimate.estimateLevel,
          estimateType: estimate.type,
          currentEstimate: estimate
        })
      });

      if (!response.ok) {
        throw new Error("Unable to complete Quality Review. Check the server app is running on port 8080.");
      }

      const review = await response.json();
      setAiReviews((current) => ({ ...current, [reviewKey]: review }));
    } catch (reviewError) {
      setAiReviewErrors((current) => ({
        ...current,
        [reviewKey]: reviewError.message
      }));
      setAiReviews((current) => ({
        ...current,
        [reviewKey]: buildLocalAiReview(estimate)
      }));
    } finally {
      setAiReviewLoadingKey("");
    }
  }

  function handlePrintEstimate() {
    if (!hasDetailedEstimate) {
      return;
    }

    const printableArea = getDetailedPrintAreaData(
      activeLevelOneTab,
      serviceEstimate,
      nativeEstimate,
      reactEstimate,
      serviceEstimateConfig,
      nativeEstimateConfig,
      reactEstimateConfig,
      serviceWorkBreakdownItems,
      workBreakdownItemsByArea.native,
      workBreakdownItemsByArea.react,
      raiddItems,
      raiddItemsByArea.native,
      raiddItemsByArea.react,
      genAiUsageItems,
      genAiUsageItemsByArea.native,
      genAiUsageItemsByArea.react,
      readinessCriteria,
      readinessCriteriaByArea.native,
      readinessCriteriaByArea.react,
      selectedEstimateLevel
    );

    if (!printableArea) {
      return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      setError("Unable to open the PDF preview tab. Please allow pop-ups for this site and try again.");
      return;
    }

    printWindow.document.open();
    printWindow.document.write(getLevelOnePrintDocumentHtml(
      formData,
      printableArea.estimate,
      printableArea.config,
      printableArea.workBreakdownItems,
      printableArea.raiddItems,
      printableArea.genAiUsageItems,
      printableArea.readinessCriteria,
      printableArea.title,
      estimateGovernance
    ));
    printWindow.document.close();
    printWindow.focus();
  }

  function handlePrintLevelZeroEstimate() {
    if (!canPrintLevelZeroEstimate) {
      return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      setError("Unable to open the PDF preview tab. Please allow pop-ups for this site and try again.");
      return;
    }

    printWindow.document.open();
    printWindow.document.write(getLevelZeroPrintDocumentHtml(
      formData,
      nativeFormData,
      reactFormData,
      isServiceChangeEnabled ? serviceEstimate : null,
      isNativeChangeEnabled ? nativeEstimate : null,
      isReactChangeEnabled ? reactEstimate : null,
      serviceEstimateConfig,
      nativeEstimateConfig,
      reactEstimateConfig,
      estimateGovernance
    ));
    printWindow.document.close();
    printWindow.focus();
  }

  async function handleSaveEstimate() {
    if (!hasDetailedEstimate) {
      return;
    }

    await saveCurrentEstimate({ userInitiated: true, downloadJson: true });
  }

  function buildCurrentEstimatePayload() {
    if (isLevelZero) {
      return buildLevelZeroEstimatePayload(
        formData,
        nativeFormData,
        reactFormData,
        serviceEstimate,
        nativeEstimate,
        reactEstimate,
        selectedChangeTypes,
        estimateGovernance
      );
    }

    if (!isDetailedEstimateLevel) {
      return null;
    }

    return buildDetailedEstimatePayload(
      selectedEstimateLevel,
      formData,
      nativeFormData,
      reactFormData,
      serviceEstimate,
      nativeEstimate,
      reactEstimate,
      detailedPanelCompletion,
      serviceWorkBreakdownItems,
      workBreakdownItemsByArea,
      raiddItems,
      raiddItemsByArea,
      genAiUsageItems,
      genAiUsageItemsByArea,
      readinessCriteria,
      readinessCriteriaByArea,
      estimateGovernance
    );
  }

  function hasGeneratedEstimateForCurrentScreen() {
    return isLevelZero ? hasLevelZeroEstimate : hasDetailedEstimate;
  }

  function isCurrentEstimateDirty() {
    if (currentScreen !== "estimate" || !hasGeneratedEstimateForCurrentScreen()) {
      return false;
    }

    const payload = buildCurrentEstimatePayload();
    const signature = getEstimatePayloadSignature(payload);
    return hasUnsavedEstimateChanges || (Boolean(signature) && signature !== lastSavedEstimateSignature);
  }

  async function saveCurrentEstimate({ userInitiated = false, downloadJson = false, saveAsNew = false } = {}) {
    if (!hasGeneratedEstimateForCurrentScreen()) {
      return false;
    }

    if (isLevelZero) {
      const entries = [["Service Changes", "service", formData, serviceEstimateConfig, serviceEstimate], ["Native Change", "native", nativeFormData, nativeEstimateConfig, nativeEstimate], ["React Change", "react", reactFormData, reactEstimateConfig, reactEstimate]].filter(([label]) => selectedChangeTypes[label]);
      try {
        if (!entries.length) throw new Error("Select at least one estimate type.");
        for (const [, area, values, config, result] of entries) {
          const current = calculateEstimate(area, values, config, "Level 0");
          if (!result || current.totalPersonDays !== result.totalPersonDays || current.numberOfEngineers !== result.numberOfEngineers || JSON.stringify(current.factors) !== JSON.stringify(result.factors)) throw new Error("Recalculate the " + area + " estimate before saving.");
        }
      } catch (validationError) { setError(validationError.message); return false; }
    }

    const changeName = (formData?.changeName || "").trim();
    const featureName = (formData?.featureName || "").trim();
    const featureReference = (formData?.featureReference || "").trim();
    const featureLink = (formData?.featureLink || "").trim();
    const featureNotes = (formData?.featureNotes || "").trim();
    if (!changeName) {
      setError("Add a Change Name before saving this estimate.");
      return false;
    }

    if (estimateGovernance.status === "Approved at Board" && !estimateGovernance.approvalDate) {
      setError("Add the Board approval date before saving an estimate marked Approved at Board.");
      return false;
    }

    setLevelZeroSaveMessage("");
    setLevelZeroSaveConfirmation("");
    setLevelZeroEstimateError("");
    setError("");

    const estimateData = buildCurrentEstimatePayload();
    const estimateLevel = selectedEstimateLevel;
    const signature = getEstimatePayloadSignature(estimateData);

    if (downloadJson) {
      downloadEstimateJson(changeName, estimateLevel, estimateData);
    }

    if (!saveAsNew && isLevelZero && activeSavedEstimateStorageSource === "local" && activeSavedEstimateId) {
      const updatedLocalEstimate = updateLevelZeroEstimateLocally(activeSavedEstimateId, changeName, estimateData);
      setLevelZeroSavedEstimates((current) => mergeLevelZeroSavedEstimates([updatedLocalEstimate], current));
      setLastSavedEstimateSignature(signature);
      setHasUnsavedEstimateChanges(false);
      setLevelZeroSaveMessage("Level 0 estimate updated locally.");
      setLevelZeroSaveConfirmation(`Updated "${changeName}" in this browser.`);
      return true;
    }

    try {
      const isUpdate = !saveAsNew && Boolean(activeSavedEstimateId) && activeSavedEstimateStorageSource !== "local";
      const response = await fetch(`${apiBaseUrl}/api/estimates${isUpdate ? `/${activeSavedEstimateId}` : ""}`, {
        method: isUpdate ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          changeName,
          featureName,
          featureReference,
          featureLink,
          featureNotes,
          estimateLevel,
          payload: estimateData
        })
      });

      if (!response.ok) {
        throw new Error(`Unable to ${isUpdate ? "update" : "save"} the estimate. Check the server app is running on port 8080.`);
      }

      const savedEstimate = await response.json();
      setActiveSavedEstimateId(savedEstimate.id);
      setActiveSavedEstimateStorageSource("server");
      setLastSavedEstimateSignature(signature);
      setHasUnsavedEstimateChanges(false);
      setLevelZeroSaveMessage(`${estimateLevel} estimate ${isUpdate ? "updated" : "saved"}.`);
      setLevelZeroSaveConfirmation(`${isUpdate ? "Updated" : "Saved"} "${changeName}" successfully.`);
      setKnownFeatureNames((current) => mergeFeatureNames(current, [featureName]));

      if (isLevelZero) {
        await loadLevelZeroSavedEstimates();
      }

      return true;
    } catch (saveError) {
      if (isLevelZero) {
        const savedEstimate = !saveAsNew && activeSavedEstimateId && activeSavedEstimateStorageSource === "local"
          ? updateLevelZeroEstimateLocally(activeSavedEstimateId, changeName, estimateData)
          : saveLevelZeroEstimateLocally(changeName, estimateData);
        setActiveSavedEstimateId(savedEstimate.id);
        setActiveSavedEstimateStorageSource("local");
        setLastSavedEstimateSignature(signature);
        setHasUnsavedEstimateChanges(false);
        setLevelZeroSavedEstimates((current) => mergeLevelZeroSavedEstimates([savedEstimate], current));
        setLevelZeroSaveMessage("Level 0 estimate saved locally.");
        setLevelZeroSaveConfirmation(`Saved "${changeName}" to this browser.`);
        setKnownFeatureNames((current) => mergeFeatureNames(current, [featureName]));
        setLevelZeroEstimateError("Start the server app to also save this estimate to the shared server store.");
        return true;
      }

      if (userInitiated) {
        setError(saveError.message);
      }
      return false;
    }
  }

  async function confirmSaveBeforeLeaving() {
    if (!isCurrentEstimateDirty()) {
      return true;
    }

    const saveDecision = await requestSaveBeforeLeavingDecision();
    if (saveDecision !== "save") {
      return true;
    }

    return saveCurrentEstimate({ userInitiated: true });
  }

  function requestSaveBeforeLeavingDecision() {
    return new Promise((resolve) => {
      setSaveBeforeLeavingPrompt({ resolve });
    });
  }

  function resolveSaveBeforeLeavingPrompt(decision) {
    if (saveBeforeLeavingPrompt?.resolve) {
      saveBeforeLeavingPrompt.resolve(decision);
    }
    setSaveBeforeLeavingPrompt(null);
  }

  function resetActiveSavedEstimateTracking() {
    setActiveSavedEstimateId("");
    setActiveSavedEstimateStorageSource("");
    setLastSavedEstimateSignature("");
    setHasUnsavedEstimateChanges(false);
  }

  async function navigateBackToLevelSelection() {
    const canLeave = await confirmSaveBeforeLeaving();
    if (!canLeave) {
      return;
    }

    setSelectedEstimateLevel("");
    setActiveLevelOneTab("service");
    setCurrentScreen(returnToAdmin ? "admin-workspace" : "level-selection");
    if (returnToAdmin) loadEstimateAdminEstimates("admin-workspace");
    resetActiveSavedEstimateTracking();
  }

  async function navigateToActuals() {
    const canLeave = await confirmSaveBeforeLeaving();
    if (!canLeave) {
      return;
    }

    setSelectedEstimateLevel("");
    setCurrentScreen("actuals");
    resetActiveSavedEstimateTracking();
  }

  async function navigateToEstimateLevel(label) {
    const canLeave = await confirmSaveBeforeLeaving();
    if (!canLeave) {
      return;
    }

    setSelectedEstimateLevel(label);
    setActiveLevelOneTab("service");
    setCurrentScreen("estimate");
    resetActiveSavedEstimateTracking();
  }

  async function progressToEstimateLevel(nextLevel, changeName) {
    const canLeave = await confirmSaveBeforeLeaving();
    if (!canLeave) {
      return;
    }

    progressToSpecificEstimateLevel(nextLevel, changeName);
    resetActiveSavedEstimateTracking();
  }

  async function openSavedEstimate(savedEstimate, selectedEstimateType = "") {
    const canLeave = await confirmSaveBeforeLeaving();
    if (!canLeave) {
      return;
    }

    setReturnToAdmin(currentScreen === "admin-workspace");
    handleOpenLevelZeroEstimate(savedEstimate, selectedEstimateType);
  }

  async function navigateToPage(destination) {
    if (destination === currentScreen) return;
    if (destination === "actuals") {
      await navigateToActuals();
      window.scrollTo(0, 0);
      return;
    }
    if (!await confirmSaveBeforeLeaving()) return;
    setReturnToAdmin(false);
    setSelectedEstimateLevel("");
    setLevelZeroModalMode("");
    resetActiveSavedEstimateTracking();
    setCurrentScreen(destination);
    if (["catalogue", "graphical-analysis", "admin-workspace"].includes(destination)) loadEstimateAdminEstimates(destination);
    window.scrollTo(0, 0);
  }

  function withNavigation(content) {
    return content;
  }

  function downloadEstimateJson(changeName, estimateLevel, estimateData) {
    const safeChangeName = (changeName || "Estimate")
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "Estimate";
    const saveDate = new Date().toISOString().slice(0, 10);
    const safeEstimateLevel = estimateLevel.replace(/\s+/g, "");
    const blob = new Blob([JSON.stringify(estimateData, null, 2)], { type: "application/json" });
    const downloadUrl = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");
    downloadLink.href = downloadUrl;
    downloadLink.download = `${safeEstimateLevel}-${safeChangeName}-${saveDate}.json`;
    downloadLink.click();
    URL.revokeObjectURL(downloadUrl);
  }

  if (selectedEstimateLevel && (!serviceEstimateConfig || !nativeEstimateConfig || !reactEstimateConfig)) {
    return withNavigation(
      React.createElement("main", { className: "page-shell" },
        React.createElement("section", { className: "hero-panel" },
          React.createElement("p", { className: "eyebrow" }, "Estimating Tool"),
          React.createElement("h1", null, "Loading Estimate Assumptions"),
          React.createElement("p", null, error || "Fetching estimate defaults.")
        )
      )
    );
  }

  if (currentScreen === "about") {
    return withNavigation(React.createElement(AboutPage, { onBack: () => navigateToPage("level-selection") }));
  }

  if (currentScreen === "principles") {
    return withNavigation(React.createElement(EstimatePrinciples, {
      configUrls, onBack: () => navigateToPage("level-selection")
    }));
  }

  if (currentScreen === "graphical-analysis") {
    return withNavigation(React.createElement(GraphicalAnalysis, {
      records: levelZeroSavedEstimates, actuals: relationshipActualsRecords, links: manualRelationshipRecords,
      loading: levelZeroEstimatesLoading, error: levelZeroEstimateError || adminConnectionMessage,
      onRetry: () => loadEstimateAdminEstimates("graphical-analysis"),
      onBack: () => navigateToPage("level-selection")
    }));
  }

  if (currentScreen === "catalogue") {
    return withNavigation(React.createElement(EstimateCatalogue, {
      actuals: relationshipActualsRecords, links: manualRelationshipRecords,
      records: levelZeroSavedEstimates, loading: levelZeroEstimatesLoading, error: levelZeroEstimateError,
      onRetry: () => loadEstimateAdminEstimates("catalogue"),
      onBack: () => navigateToPage("level-selection"),
      onOpen: (record, area) => { setLevelZeroModalMode(""); openSavedEstimate(record, area); }
    }));
  }

  if (currentScreen === "admin-workspace") {
    return withNavigation(React.createElement(AdminWorkspace, {
      records: [...levelZeroSavedEstimates].sort(compareSavedEstimateDates), actuals: relationshipActualsRecords,
      view: adminView, setView: setAdminView, loading: levelZeroEstimatesLoading,
      error: levelZeroEstimateError || adminConnectionMessage, message: adminTableMessage, authenticated: isAdminAuthenticated,
      onClose: () => navigateToPage("level-selection"),
      onRetry: () => loadEstimateAdminEstimates("admin-workspace"), onOpen: openSavedEstimate,
      onSave: saveAdminDetails, onExport: downloadFinancialYearExcel,
      onUnlock: () => { setPendingAdminModalMode("admin-workspace"); setAdminPasscodeInput(""); setAdminLoginError(""); setLevelZeroModalMode("admin-login"); },
      login: levelZeroModalMode === "admin-login" ? renderEstimateAdminLogin(adminPasscodeInput, setAdminPasscodeInput, adminLoginError, submitAdminLogin) : null,
      onEditActuals: () => { setAdminTableTab("Actuals"); setAdminView(current => ({ ...current, tab: "Advanced" })); },
      advanced: isAdminAuthenticated ? renderEstimateAdminEditableTable(
        levelZeroSavedEstimates, relationshipActualsRecords, adminTableTab, setAdminTableTab, adminTableMessage,
        updateAdminEstimateField, updateAdminActualField, updateAdminRelationshipField,
        saveAdminEstimateRow, saveAdminActualRow, saveAdminRelationshipRow, handleDeleteLevelZeroEstimate,
        deleteActualsRecord, deleteManualRelationship, manualRelationshipRecords, manualRelationshipForm,
        manualRelationshipMessage, updateManualRelationshipForm, addManualRelationship, adminTableFinancialYear, setAdminTableFinancialYear
      ) : null
    }));
  }

  if (currentScreen === "level-selection") {
    return withNavigation(React.createElement(HomePage, { onEstimate: navigateToEstimateLevel, onNavigate: navigateToPage }));
  }

  if (currentScreen === "actuals") {
    return withNavigation(renderActualsPage({
      actualsRecords,
      actualsForm,
      editingActualsId,
      actualsLoading,
      actualsError,
      actualsMessage,
      actualsSearchTerm,
      actualsLevelTwoEstimates,
      actualsEstimateLookupTerm,
      relationshipSavedEstimates,
      relationshipActualsRecords,
      manualRelationshipRecords,
      manualRelationshipForm,
      manualRelationshipMessage,
      relationshipLoading,
      relationshipError,
      onBack: () => navigateToPage("level-selection"),
      onSearch: setActualsSearchTerm,
      onEstimateLookupSearch: setActualsEstimateLookupTerm,
      onUseLevelTwoEstimate: useLevelTwoEstimateForActuals,
      onChange: updateActualsFormValue,
      onSave: saveActualsRecord,
      onEdit: editActualsRecord,
      onDelete: deleteActualsRecord,
      onCancelEdit: resetActualsForm,
      onRelationshipFormChange: updateManualRelationshipForm,
      onAddRelationship: addManualRelationship,
      onDeleteRelationship: deleteManualRelationship
    }));
  }

  const levelZeroInputs = React.createElement(LevelZeroTechnologyInputs, {
          selected: selectedChangeTypes,
          onCalculate: calculateSelectedLevelZero,
          error,
          cards: {
            service: renderStandardServiceChangeCard(serviceChangeFields, serviceEstimateConfig, formData, updateFormValue, event => { event.preventDefault(); calculateSelectedLevelZero(); }, loading, true, ""),
            react: renderEstimateCard("Digital React Change", reactChangeFields, reactEstimateConfig, reactFormData, updateReactFormValue, event => { event.preventDefault(); calculateSelectedLevelZero(); }, loading, true, "Calculate React Estimate", "react"),
            native: renderEstimateCard("Digital Native Change", nativeChangeFields, nativeEstimateConfig, nativeFormData, updateNativeFormValue, event => { event.preventDefault(); calculateSelectedLevelZero(); }, loading, true, "Calculate Native Estimate", "native")
          }
        });

  return withNavigation(
    React.createElement("main", { className: `page-shell${isLevelZero ? " l0-polished" : ""}` },
      creatingFeature ? React.createElement(CreateFeatureDialog, { features: knownFeatures, onCancel: () => setCreatingFeature(false), onCreate: completeNewFeature }) : null,

      React.createElement("section", { className: `hero-panel${isLevelZero ? " level-zero-hero" : ""}${isDetailedEstimateLevel ? " level-one-hero" : ""}` },
        React.createElement("div", { className: "version-badge" }, "V2.0.2"),
        React.createElement("div", { className: isLevelZero ? "level-zero-hero-main" : (isDetailedEstimateLevel ? "level-one-hero-main" : "") },
          React.createElement(BackButton, {
            onClick: navigateBackToLevelSelection,
            label: returnToAdmin ? "Back to Manage Estimates" : "Back to home"
          }),
          React.createElement("div", { className: "hero-logo-wrap" },
            React.createElement("img", {
              className: "hero-logo",
              src: "./logo.png?v=4",
              alt: "EstiMate logo"
            })
          ),
          React.createElement("h1", null, selectedEstimateLevel),
          React.createElement("p", { className: "hero-copy" },
            isDetailedEstimateLevel
              ? `Enter the ${selectedEstimateLevel} estimate data across Service, React, and Native tabs.`
              : "Name the change, select one or more technologies, then calculate effort for each technology and the whole change."
          ),
          isDetailedEstimateLevel ? renderLevelOneEstimateHeaderFields(
            formData,
            updateFormValue,
            updateEstimateMetadataValue,
            knownFeatures,
            updateFeatureName,
            createFeatureName,
            editSelectedFeatureName
          ) : React.createElement("div", { className: "level-zero-identity-fields" },
            fieldText(
              "Change Name",
              formData.changeName,
              (event) => updateFormValue("changeName", event.target.value),
              false,
              true,
              "Example: Push Preference Centre"
            ),
            React.createElement("details", { className: "l0-optional-details" },
              React.createElement("summary", null, "Feature and planning details (optional)"),
            renderFeatureNameField(
              formData.featureName,
              formData.featureReference,
              formData.featureLink,
              formData.featureNotes,
              knownFeatures,
              updateFeatureName,
              (value) => updateEstimateMetadataValue("featureReference", value),
              (value) => updateEstimateMetadataValue("featureLink", value),
              (value) => updateEstimateMetadataValue("featureNotes", value),
              createFeatureName,
              editSelectedFeatureName
            ),
            renderEstimatePlanningFields(formData, updateEstimateMetadataValue)
            )
          ),
          isLevelZero ? levelZeroInputs : null
        ),
        isDetailedEstimateLevel ? null : isLevelZero ? React.createElement("div", { className: "l0-right-column" },
          renderLevelZeroScopePanel(selectedChangeTypes, toggleChangeType),
          React.createElement(LevelZeroOverview, {
        entries: levelZeroEntries,
        changeName: formData.changeName, dirty: isCurrentEstimateDirty(), saved: Boolean(activeSavedEstimateId),
        onSave: () => saveCurrentEstimate({ userInitiated: true }),
        onSaveNew: () => saveCurrentEstimate({ userInitiated: true, saveAsNew: true }),
        onCalculate: calculateSelectedLevelZero
      })
        ) : React.createElement("div", { className: "hero-stats" },
          React.createElement("div", { className: "toggle-group" },
            React.createElement("p", { className: "toggle-group-label" }, "Scope Areas"),
            changeTypeOptions.map((label) => toggleCard(
              label,
              selectedChangeTypes[label],
              () => toggleChangeType(label)
            ))
          )
        )
      ),

      isDetailedEstimateLevel
        ? renderLevelOneTabs(
          activeLevelOneTab,
          setActiveLevelOneTab,
          {
            service: renderServiceChangeCard(
              serviceChangeFields,
            serviceEstimateConfig,
            formData,
            updateFormValue,
            serviceWorkBreakdownItems.length,
            selectedEstimateLevel,
            handleSubmit,
            loading,
            isLevelOneHeaderComplete,
            true,
            error,
              activeServicePanel,
              setActiveServicePanel,
              servicePanelCompletion,
              markServicePanelComplete,
              serviceWorkBreakdownItems,
              editingServiceWorkBreakdownItemId,
              setEditingServiceWorkBreakdownItemId,
              addServiceWorkBreakdownItem,
              updateServiceWorkBreakdownItem,
              removeServiceWorkBreakdownItem,
              raiddItems,
              editingRaiddItemId,
              setEditingRaiddItemId,
              addRaiddItem,
              updateRaiddItem,
              removeRaiddItem,
              genAiUsageItems,
              editingGenAiUsageItemId,
              setEditingGenAiUsageItemId,
              addGenAiUsageItem,
              updateGenAiUsageItem,
              removeGenAiUsageItem,
              readinessCriteria,
              updateReadinessCriteria,
              "Service Change Details",
              levelOneHiddenServiceFieldKeys,
              "Calculate Service Estimate",
              "service"
            ),
            react: renderServiceChangeCard(
              reactChangeFields,
              reactEstimateConfig,
              reactFormData,
              updateReactFormValue,
              workBreakdownItemsByArea.react.length,
              selectedEstimateLevel,
              handleReactSubmit,
              loading,
              isLevelOneHeaderComplete,
              true,
              error,
              activeDetailedPanels.react,
              (panelKey) => setActiveDetailPanel("react", panelKey),
              detailedPanelCompletion.react,
              (panelKey) => markDetailPanelComplete("react", panelKey),
              workBreakdownItemsByArea.react,
              editingWorkBreakdownItemIds.react,
              (id) => setEditingWorkBreakdownItemIds((current) => ({ ...current, react: id })),
              () => addWorkBreakdownItem("react"),
              (id, field, value) => updateWorkBreakdownItem("react", id, field, value),
              (id) => removeWorkBreakdownItem("react", id),
              raiddItemsByArea.react,
              editingRaiddItemIds.react,
              (id) => setEditingRaiddItemIds((current) => ({ ...current, react: id })),
              () => addRaiddItemForArea("react"),
              (id, field, value) => updateRaiddItemForArea("react", id, field, value),
              (id) => removeRaiddItemForArea("react", id),
              genAiUsageItemsByArea.react,
              editingGenAiUsageItemIds.react,
              (id) => setEditingGenAiUsageItemIds((current) => ({ ...current, react: id })),
              () => addGenAiUsageItemForArea("react"),
              (id, field, value) => updateGenAiUsageItemForArea("react", id, field, value),
              (id) => removeGenAiUsageItemForArea("react", id),
              readinessCriteriaByArea.react,
              (key, field, value) => updateReadinessCriteriaForArea("react", key, field, value),
              "React Change Details",
              [],
              "Calculate React Estimate",
              "react"
            ),
            native: renderServiceChangeCard(
              nativeChangeFields,
              nativeEstimateConfig,
              nativeFormData,
              updateNativeFormValue,
              workBreakdownItemsByArea.native.length,
              selectedEstimateLevel,
              handleNativeSubmit,
              loading,
              isLevelOneHeaderComplete,
              true,
              error,
              activeDetailedPanels.native,
              (panelKey) => setActiveDetailPanel("native", panelKey),
              detailedPanelCompletion.native,
              (panelKey) => markDetailPanelComplete("native", panelKey),
              workBreakdownItemsByArea.native,
              editingWorkBreakdownItemIds.native,
              (id) => setEditingWorkBreakdownItemIds((current) => ({ ...current, native: id })),
              () => addWorkBreakdownItem("native"),
              (id, field, value) => updateWorkBreakdownItem("native", id, field, value),
              (id) => removeWorkBreakdownItem("native", id),
              raiddItemsByArea.native,
              editingRaiddItemIds.native,
              (id) => setEditingRaiddItemIds((current) => ({ ...current, native: id })),
              () => addRaiddItemForArea("native"),
              (id, field, value) => updateRaiddItemForArea("native", id, field, value),
              (id) => removeRaiddItemForArea("native", id),
              genAiUsageItemsByArea.native,
              editingGenAiUsageItemIds.native,
              (id) => setEditingGenAiUsageItemIds((current) => ({ ...current, native: id })),
              () => addGenAiUsageItemForArea("native"),
              (id, field, value) => updateGenAiUsageItemForArea("native", id, field, value),
              (id) => removeGenAiUsageItemForArea("native", id),
              readinessCriteriaByArea.native,
              (key, field, value) => updateReadinessCriteriaForArea("native", key, field, value),
              "Native Change Details",
              [],
              "Calculate Native Estimate",
              "native"
            )
          }
        )
        : null,
      renderCalculatedEstimates(
        isLevelZero ? levelZeroRows.find(row => row.area === "service" && !row.stale)?.result || null : serviceEstimate,
        isLevelZero ? levelZeroRows.find(row => row.area === "native" && !row.stale)?.result || null : nativeEstimate,
        isLevelZero ? levelZeroRows.find(row => row.area === "react" && !row.stale)?.result || null : reactEstimate,
        serviceEstimateConfig,
        nativeEstimateConfig,
        reactEstimateConfig,
        aiReviews,
        aiReviewLoadingKey,
        aiReviewErrors,
        handleAiReview
      ),
      (isLevelZero || isDetailedEstimateLevel) ? renderEstimateGovernanceCard(
        estimateGovernance,
        updateEstimateGovernance
      ) : null,
      isLevelZero ? renderLevelZeroEstimateControls(
        canSaveLevelZeroEstimate,
        canPrintLevelZeroEstimate,
        handleSaveLevelZeroEstimate,
        handlePrintLevelZeroEstimate,
        () => loadLevelZeroSavedEstimates("all"),
        () => progressToNextEstimateLevel(formData.changeName),
        levelZeroSaveMessage,
        levelZeroSaveConfirmation,
        () => setLevelZeroSaveConfirmation("")
      ) : null,
      isDetailedEstimateLevel ? renderLevelOneEstimateControls(
        selectedEstimateLevel,
        canUseLevelOneEstimateControls,
        handleSaveEstimate,
        handlePrintEstimate,
        () => loadSavedEstimatesByLevel(selectedEstimateLevel, "all"),
        () => progressToEstimateLevel("Level 2", formData.changeName)
      ) : null,
      isLevelOneServiceEstimateCalculated ? renderPrintableLevelOneEstimate(
        formData,
        serviceEstimate,
        serviceEstimateConfig,
        serviceWorkBreakdownItems,
        raiddItems,
        genAiUsageItems,
        readinessCriteria
      ) : null,
      (isLevelZero || isDetailedEstimateLevel) && levelZeroModalMode && !levelZeroModalMode.startsWith("admin-") ? renderLevelZeroSavedEstimatesModal(
        selectedEstimateLevel,
        levelZeroModalMode,
        levelZeroSavedEstimates,
        savedEstimateTypeFilter,
        setSavedEstimateTypeFilter,
        savedEstimateSearchTerm,
        setSavedEstimateSearchTerm,
        levelZeroEstimatesLoading,
        levelZeroEstimateError,
        openSavedEstimate,
        handleDeleteLevelZeroEstimate,
        () => {
          setLevelZeroModalMode("");
          setSavedEstimateTypeFilter("");
          setSavedEstimateSearchTerm("");
        }
      ) : null,
      saveBeforeLeavingPrompt ? renderSaveBeforeLeavingDialog(
        () => resolveSaveBeforeLeavingPrompt("save"),
        () => resolveSaveBeforeLeavingPrompt("dont-save")
      ) : null
    )
  );
}

function renderLevelZeroScopePanel(
  selectedChangeTypes,
  onToggleChangeType
) {
  return React.createElement("aside", { className: "level-zero-top-panel" },
    React.createElement("section", { className: "level-zero-scope-card" },
      React.createElement("h2", null, "1. Choose technologies"),
      React.createElement("p", null, "Choose one technology for a specialist team, or any combination for a full-stack change."),
      React.createElement("div", { className: "l0-technology-options" },
        [["Service Changes", "Services", "APIs, integrations and backend changes"], ["React Change", "React", "Web journeys and React screens"], ["Native Change", "Native", "iOS and Android app changes"]].map(([key, label, description]) =>
          React.createElement("label", { key, className: `l0-technology-option${selectedChangeTypes[key] ? " is-selected" : ""}` },
            React.createElement("input", { type: "checkbox", checked: selectedChangeTypes[key], onChange: () => onToggleChangeType(key) }),
            React.createElement("span", null, React.createElement("strong", null, label), React.createElement("small", null, description))
          ))
      )
    )
  );
}

function renderSaveBeforeLeavingDialog(onSave, onDontSave) {
  return React.createElement("div", { className: "modal-backdrop save-before-leaving-backdrop", role: "presentation" },
    React.createElement("section", {
      className: "saved-estimates-modal save-before-leaving-modal",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "Unsaved estimate changes"
    },
      React.createElement("div", { className: "modal-header" },
        React.createElement("div", null,
          React.createElement("p", { className: "eyebrow" }, "Unsaved Estimate"),
          React.createElement("h2", null, "Save Changes Before Leaving?")
        )
      ),
      React.createElement("p", { className: "placeholder-copy" },
        "This estimate has not been saved, or has changes since it was last saved."
      ),
      React.createElement("div", { className: "save-before-leaving-actions" },
        React.createElement("button", {
          type: "button",
          className: "primary-button",
          onClick: onSave
        }, "Save"),
        React.createElement("button", {
          type: "button",
          className: "secondary-button",
          onClick: onDontSave
        }, "Dont Save")
      )
    )
  );
}

function renderActualsPage({
  actualsRecords,
  actualsForm,
  editingActualsId,
  actualsLoading,
  actualsError,
  actualsMessage,
  actualsSearchTerm,
  actualsLevelTwoEstimates,
  actualsEstimateLookupTerm,
  relationshipSavedEstimates,
  relationshipActualsRecords,
  manualRelationshipRecords,
  manualRelationshipForm,
  manualRelationshipMessage,
  relationshipLoading,
  relationshipError,
  onBack,
  onSearch,
  onEstimateLookupSearch,
  onUseLevelTwoEstimate,
  onChange,
  onSave,
  onEdit,
  onDelete,
  onCancelEdit,
  onRelationshipFormChange,
  onAddRelationship,
  onDeleteRelationship
}) {
  const filteredActualsRecords = filterActualsRecords(actualsRecords, actualsSearchTerm);
  const hasActualsSearch = Boolean(actualsSearchTerm.trim());
  const outstandingLevelTwoEstimates = filterLevelTwoEstimatesWithoutActuals(actualsLevelTwoEstimates, actualsRecords);
  const filteredLevelTwoEstimates = filterActualsLevelTwoEstimates(outstandingLevelTwoEstimates, actualsEstimateLookupTerm);
  const hasEstimateLookupSearch = Boolean(actualsEstimateLookupTerm.trim());

  return React.createElement("main", { className: "page-shell actuals-page" },
    React.createElement("section", { className: "hero-panel actuals-hero" },
      React.createElement("div", { className: "version-badge" }, "V2.0.2"),
      React.createElement(BackButton, { onClick: onBack }),
      React.createElement("div", { className: "hero-logo-wrap" },
        React.createElement("img", {
          className: "hero-logo",
          src: "./logo.png?v=4",
          alt: "EstiMate logo"
        })
      ),
      React.createElement("p", { className: "eyebrow" }, "Feature Actuals"),
      React.createElement("h1", null, "Enter Actuals"),
      React.createElement("p", { className: "hero-copy" },
        "Capture completed release outcomes so future estimates can be compared against delivered actuals."
      ),
      React.createElement("div", { className: "actuals-hero-stats" },
        React.createElement("article", null,
          React.createElement("span", null, "Stored Actuals"),
          React.createElement("strong", null, actualsRecords.length)
        ),
        React.createElement("article", null,
          React.createElement("span", null, "Visible Records"),
          React.createElement("strong", null, filteredActualsRecords.length)
        ),
        React.createElement("article", null,
          React.createElement("span", null, "Status"),
          React.createElement("strong", null, actualsLoading ? "Loading" : "Ready")
        )
      )
    ),
    React.createElement("section", { className: "card actuals-lookup-card" },
      React.createElement("div", { className: "section-heading-row" },
        React.createElement("div", null,
          React.createElement("p", { className: "eyebrow" }, "Level 2 Lookup"),
          React.createElement("h2", null, "Find The Estimate For These Actuals"),
          React.createElement("p", { className: "section-helper-text" },
            "Search saved Level 2 estimates that do not yet have Feature Actuals recorded against the same Feature Reference."
          )
        ),
        React.createElement("span", { className: "actuals-count-pill" },
          `${filteredLevelTwoEstimates.length} Outstanding`
        )
      ),
      React.createElement("div", { className: "actuals-search-panel actuals-lookup-search" },
        React.createElement("label", { className: "field actuals-search-field" },
          React.createElement("span", null, "Search Level 2 Estimates"),
          React.createElement("input", {
            type: "search",
            value: actualsEstimateLookupTerm,
            placeholder: "Search by change, feature, type, reference, date, or total",
            onChange: (event) => onEstimateLookupSearch(event.target.value)
          })
        ),
        React.createElement("button", {
          type: "button",
          className: "secondary-button",
          disabled: !hasEstimateLookupSearch,
          onClick: () => onEstimateLookupSearch("")
        }, "Clear Search")
      ),
      filteredLevelTwoEstimates.length === 0
        ? React.createElement("p", { className: "empty-state-text" },
          outstandingLevelTwoEstimates.length
            ? "No outstanding Level 2 estimates match the current search."
            : actualsLevelTwoEstimates.length
              ? "All saved Level 2 estimates with matching Feature References already have Feature Actuals recorded."
            : "No saved Level 2 estimates are available. Start the server app or save a Level 2 estimate first."
        )
        : React.createElement("div", { className: "actuals-lookup-results" },
          filteredLevelTwoEstimates.slice(0, 8).map((estimate) => renderActualsLevelTwoEstimateCard(
            estimate,
            onUseLevelTwoEstimate
          ))
        )
    ),
    React.createElement("section", { className: "card actuals-entry-card" },
      React.createElement("div", { className: "section-heading-row" },
        React.createElement("div", null,
          React.createElement("p", { className: "eyebrow" }, editingActualsId ? "Update Actuals" : "New Actuals"),
          React.createElement("h2", null, editingActualsId ? "Modify Feature Actuals" : "Capture Feature Actuals"),
          React.createElement("p", { className: "section-helper-text" },
            "Record delivered outcomes against a feature so estimates can be calibrated with real release evidence."
          )
        ),
        editingActualsId ? React.createElement("button", {
          type: "button",
          className: "secondary-button",
          onClick: onCancelEdit
        }, "Cancel Edit") : null
      ),
      React.createElement("form", { className: "actuals-form", onSubmit: onSave },
        React.createElement("label", { className: "field actuals-feature-name-field" },
          React.createElement("span", null, "Feature Name"),
          React.createElement("input", {
            type: "text",
            value: actualsForm.featureName,
            required: true,
            onChange: (event) => onChange("featureName", event.target.value)
          })
        ),
        React.createElement("label", { className: "field actuals-feature-reference-field" },
          React.createElement("span", null, "Feature Reference"),
          React.createElement("input", {
            type: "text",
            value: actualsForm.featureReference,
            placeholder: "Example: DPM-1533",
            required: true,
            onChange: (event) => onChange("featureReference", event.target.value)
          })
        ),
        React.createElement("label", { className: "field actuals-feature-link-field" },
          React.createElement("span", null, "Feature Link"),
          React.createElement("input", {
            type: "url",
            value: actualsForm.featureLink,
            placeholder: "Example: https://...",
            onChange: (event) => onChange("featureLink", event.target.value)
          })
        ),
        React.createElement("label", { className: "field actuals-change-name-field" },
          React.createElement("span", null, "Change Name"),
          React.createElement("input", {
            type: "text",
            value: actualsForm.changeName,
            required: true,
            onChange: (event) => onChange("changeName", event.target.value)
          })
        ),
        React.createElement("label", { className: "field actuals-technology-field" },
          React.createElement("span", null, "Technology"),
          React.createElement("select", {
            value: actualsForm.technologyChannel,
            required: true,
            onChange: (event) => onChange("technologyChannel", event.target.value)
          },
            actualTechnologyChannelOptions.map((option) => React.createElement("option", {
              key: option,
              value: option
            }, option))
          )
        ),
        React.createElement("label", { className: "field actuals-sprints-field" },
          React.createElement("span", null, "Number of Sprints"),
          React.createElement("input", {
            type: "text",
            value: actualsForm.actualsSprints,
            placeholder: "Example: 5 Sprints",
            required: true,
            onChange: (event) => onChange("actualsSprints", event.target.value)
          })
        ),
        React.createElement("label", { className: "field actuals-person-days-field" },
          React.createElement("span", null, "Number of Person Days"),
          React.createElement("input", {
            type: "text",
            value: actualsForm.numberOfPersonDays,
            placeholder: "Example: 50",
            onChange: (event) => onChange("numberOfPersonDays", event.target.value)
          })
        ),
        React.createElement("label", { className: "field actuals-duration-field" },
          React.createElement("span", null, "Duration"),
          React.createElement("input", {
            type: "text",
            value: actualsForm.duration,
            placeholder: "Example: 25 Days",
            onChange: (event) => onChange("duration", event.target.value)
          })
        ),
        React.createElement("label", { className: "field actuals-release-field" },
          React.createElement("span", null, "Actual Release"),
          React.createElement("input", {
            type: "text",
            value: actualsForm.actualRelease,
            placeholder: "Example: R152",
            onChange: (event) => onChange("actualRelease", event.target.value)
          })
        ),
        React.createElement("label", { className: "field actuals-comments-field" },
          React.createElement("span", null, "Overall Comments / Updates"),
          React.createElement("textarea", {
            value: actualsForm.comments,
            rows: 4,
            onChange: (event) => onChange("comments", event.target.value)
          })
        ),
        React.createElement("div", { className: "actuals-save-row" },
          React.createElement("span", null, editingActualsId ? "Review the updated details before saving." : "Add this release outcome to the calibration library."),
          React.createElement("button", {
            type: "submit",
            className: "primary-button actuals-save-button",
            disabled: actualsLoading
          }, editingActualsId ? "Update Actuals" : "Save Actuals")
        )
      ),
      actualsMessage ? React.createElement("p", { className: "success-text" }, actualsMessage) : null,
      actualsError ? React.createElement("p", { className: "error-text" }, actualsError) : null
    ),
    React.createElement("section", { className: "card actuals-list-card" },
      React.createElement("div", { className: "section-heading-row" },
        React.createElement("div", null,
          React.createElement("p", { className: "eyebrow" }, "Saved Actuals"),
          React.createElement("h2", null, `${filteredActualsRecords.length} Of ${actualsRecords.length} Feature Actuals`),
          React.createElement("p", { className: "section-helper-text" },
            "Search, modify, or remove actual delivery outcomes used by Quality Review."
          )
        ),
        React.createElement("span", { className: "actuals-count-pill" }, actualsLoading ? "Loading" : "Stored In Tool")
      ),
      React.createElement("div", { className: "actuals-search-panel" },
        React.createElement("label", { className: "field actuals-search-field" },
          React.createElement("span", null, "Search Actuals"),
          React.createElement("input", {
            type: "search",
            value: actualsSearchTerm,
            placeholder: "Search feature, reference, change, technology, release, sprints, or comments",
            onChange: (event) => onSearch(event.target.value)
          })
        ),
        React.createElement("button", {
          type: "button",
          className: "secondary-button",
          disabled: !hasActualsSearch,
          onClick: () => onSearch("")
        }, "Clear Search")
      ),
      actualsRecords.length === 0
        ? React.createElement("p", { className: "empty-state-text" }, "No actuals have been saved yet.")
        : filteredActualsRecords.length === 0
          ? React.createElement("p", { className: "empty-state-text" }, "No actuals match the current search.")
        : React.createElement("div", { className: "actuals-table-wrap" },
          React.createElement("table", { className: "actuals-table" },
            React.createElement("thead", null,
              React.createElement("tr", null,
                React.createElement("th", null, "Feature Name"),
                React.createElement("th", null, "Feature Reference"),
                React.createElement("th", null, "Feature Link"),
                React.createElement("th", null, "Change Name"),
                React.createElement("th", null, "Technology"),
                React.createElement("th", null, "Number of Sprints"),
                React.createElement("th", null, "Number of Person Days"),
                React.createElement("th", null, "Duration"),
                React.createElement("th", null, "Actual Release"),
                React.createElement("th", null, "Comments"),
                React.createElement("th", null, "Actions")
              )
            ),
            React.createElement("tbody", null,
              filteredActualsRecords.map((record) => React.createElement("tr", { key: record.id },
                React.createElement("td", null, getActualRecordFeatureName(record) || "-"),
                React.createElement("td", null, getActualRecordFeatureReference(record) || "-"),
                React.createElement("td", null, getActualRecordFeatureLink(record)
                  ? React.createElement("a", { href: getActualRecordFeatureLink(record), target: "_blank", rel: "noreferrer" }, "Open Link")
                  : "-"
                ),
                React.createElement("td", null, getActualRecordChangeName(record) || "-"),
                React.createElement("td", null, getActualRecordTechnology(record) || "-"),
                React.createElement("td", null, getActualRecordSprints(record) || "-"),
                React.createElement("td", null, record.numberOfPersonDays || "-"),
                React.createElement("td", null, record.duration || "-"),
                React.createElement("td", null, record.actualRelease || "-"),
                React.createElement("td", { className: "actuals-comments-cell" }, record.comments || "-"),
                React.createElement("td", null,
                  React.createElement("div", { className: "actuals-row-actions" },
                    React.createElement("button", {
                      type: "button",
                      className: "compact-action-button",
                      onClick: () => onEdit(record)
                    }, "Modify"),
                    React.createElement("button", {
                      type: "button",
                      className: "remove-breakdown-button",
                      onClick: () => onDelete(record.id)
                    }, "Delete")
                  )
                )
              ))
            )
          )
        )
    )
  );
}

function filterActualsRecords(actualsRecords, searchTerm) {
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  if (!normalizedSearchTerm) {
    return actualsRecords;
  }

  return actualsRecords.filter((record) => [
    getActualRecordFeatureName(record),
    getActualRecordFeatureReference(record),
    getActualRecordFeatureLink(record),
    getActualRecordChangeName(record),
    getActualRecordTechnology(record),
    getActualRecordSprints(record),
    record.numberOfPersonDays,
    record.duration,
    record.actualRelease,
    record.comments
  ].some((value) => String(value || "").toLowerCase().includes(normalizedSearchTerm)));
}

function filterLevelTwoEstimatesWithoutActuals(estimates = [], actualsRecords = []) {
  const actualFeatureReferences = new Set(
    actualsRecords
      .map((record) => normalizeRelationshipValue(getActualRecordFeatureReference(record)))
      .filter(Boolean)
  );

  return estimates.filter((estimate) => {
    const estimateFeatureReference = normalizeRelationshipValue(getSavedEstimateFeatureReference(estimate));
    return !estimateFeatureReference || !actualFeatureReferences.has(estimateFeatureReference);
  });
}

function filterActualsLevelTwoEstimates(estimates, searchTerm) {
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();
  const levelTwoEstimates = [...estimates].sort(compareSavedEstimateDates);

  if (!normalizedSearchTerm) {
    return levelTwoEstimates;
  }

  return levelTwoEstimates.filter((estimate) => {
    const areas = getSavedEstimateAreas(estimate);
    const text = [
      estimate.changeName,
      getSavedEstimateFeatureName(estimate),
      getSavedEstimateFeatureReference(estimate),
      getSavedEstimateFeatureLink(estimate),
      estimate.estimateLevel,
      areas.map(getEstimateAreaLabel).join(" "),
      formatSavedEstimateDate(estimate.updatedAt || estimate.createdAt),
      ...areas.map((area) => estimate.payload?.[area]?.estimate?.totalPersonDays),
      ...areas.map((area) => estimate.payload?.[area]?.formData?.releaseTarget)
    ].join(" ").toLowerCase();
    return text.includes(normalizedSearchTerm);
  });
}

function renderActualsLevelTwoEstimateCard(estimate, onUseLevelTwoEstimate) {
  const areas = getSavedEstimateAreas(estimate);
  const featureName = getSavedEstimateFeatureName(estimate);
  const featureReference = getSavedEstimateFeatureReference(estimate);
  const featureLink = getSavedEstimateFeatureLink(estimate);

  return React.createElement("article", { className: "actuals-lookup-result-card", key: estimate.id },
    React.createElement("div", null,
      React.createElement("h3", null, estimate.changeName || "Unnamed Level 2 Estimate"),
      React.createElement("p", null, featureName || "Unassigned Feature"),
      React.createElement("div", { className: "actuals-lookup-meta" },
        React.createElement("span", null, `Saved ${formatSavedEstimateDate(estimate.updatedAt || estimate.createdAt)}`),
        featureReference ? React.createElement("span", null, featureReference) : null,
        featureLink ? React.createElement("a", { href: featureLink, target: "_blank", rel: "noreferrer" }, "Feature Link") : null
      )
    ),
    React.createElement("div", { className: "actuals-lookup-area-actions" },
      areas.length
        ? areas.map((area) => {
          const estimateData = estimate.payload?.[area]?.estimate || {};
          const total = estimateData.totalPersonDaysWithInnovation ?? estimateData.totalPersonDays;
          return React.createElement("button", {
            type: "button",
            className: "secondary-button compact-action-button",
            key: area,
            onClick: () => onUseLevelTwoEstimate(estimate, area)
          }, `${getEstimateAreaLabel(area)}${total !== undefined ? ` | ${formatPersonDays(total)}` : ""}`);
        })
        : React.createElement("button", {
          type: "button",
          className: "secondary-button compact-action-button",
          onClick: () => onUseLevelTwoEstimate(estimate)
        }, "Use Estimate")
    )
  );
}

function buildCurrentEstimateRelationshipContext(
  estimateLevel,
  formData,
  serviceEstimate,
  nativeEstimate,
  reactEstimate,
  selectedChangeTypes,
  activeSavedEstimateId = ""
) {
  const estimatesByType = {
    service: serviceEstimate,
    native: nativeEstimate,
    react: reactEstimate
  };
  const activeTypes = ["service", "native", "react"].filter((estimateType) => (
    estimatesByType[estimateType]?.estimateLevel === estimateLevel ||
    selectedChangeTypes?.[getChangeTypeKeyForEstimateType(estimateType)]
  ));

  return {
    source: "estimate",
    title: formData?.changeName || `${estimateLevel} Estimate`,
    featureName: formData?.featureName || "",
    featureReference: formData?.featureReference || "",
    featureLink: formData?.featureLink || "",
    changeName: formData?.changeName || "",
    estimateLevel,
    estimateTypes: activeTypes.length ? activeTypes : ["service", "native", "react"],
    activeSavedEstimateId
  };
}

function buildActualsRelationshipContext(actualsForm) {
  return {
    source: "actuals",
    title: actualsForm?.changeName || "Feature Actuals",
    featureName: actualsForm?.featureName || "",
    featureReference: actualsForm?.featureReference || "",
    featureLink: actualsForm?.featureLink || "",
    changeName: actualsForm?.changeName || "",
    estimateLevel: actualsForm?.linkedEstimateLevel || "Actuals",
    estimateTypes: [normalizeEstimateType(actualsForm?.linkedEstimateType || actualsForm?.technologyChannel)].filter(Boolean),
    activeSavedEstimateId: actualsForm?.linkedEstimateId || ""
  };
}

function renderRelationshipPanel(
  context,
  savedEstimates,
  actualsRecords,
  manualRelationships = [],
  manualRelationshipForm = defaultManualRelationshipForm,
  manualRelationshipMessage = "",
  isLoading,
  error,
  onRelationshipFormChange,
  onAddRelationship,
  onDeleteRelationship
) {
  const relationshipItems = buildRelationshipSelectableItems(savedEstimates, actualsRecords);
  const relationships = buildEstimateRelationships(context, savedEstimates, actualsRecords, manualRelationships);

  return React.createElement("section", { className: "card relationship-card" },
    React.createElement("div", { className: "section-heading-row" },
      React.createElement("div", null,
        React.createElement("p", { className: "eyebrow" }, "Estimate Relationships"),
        React.createElement("h2", null, "Direct Links"),
        React.createElement("p", { className: "section-helper-text" },
          "Direct links connect estimates and actuals for the same feature and technology as the estimate matures."
        )
      ),
      React.createElement("span", { className: "actuals-count-pill" },
        isLoading ? "Loading" : `${relationships.direct.length} Direct`
      )
    ),
    error ? React.createElement("p", { className: "relationship-warning" }, error) : null,
    React.createElement("div", { className: "relationship-columns" },
      renderRelationshipGroup("Direct Progression", relationships.direct, "Shows the same feature moving from Level 0 to Level 2 and actuals.")
    ),
    renderManualRelationshipEditor(
      relationshipItems,
      manualRelationships,
      manualRelationshipForm,
      manualRelationshipMessage,
      onRelationshipFormChange,
      onAddRelationship,
      onDeleteRelationship
    )
  );
}

function renderRelationshipGroup(title, items, emptyText) {
  return React.createElement("section", { className: "relationship-group" },
    React.createElement("div", { className: "relationship-group-heading" },
      React.createElement("h3", null, title),
      React.createElement("span", null, items.length)
    ),
    items.length
      ? React.createElement("div", { className: "relationship-item-list" },
        items.slice(0, 8).map((item) => renderRelationshipItem(item))
      )
      : React.createElement("p", { className: "empty-state-text" }, emptyText)
  );
}

function renderRelationshipItem(item) {
  return React.createElement("article", { className: `relationship-item relationship-${item.relationshipType}`, key: item.key },
    React.createElement("div", null,
      React.createElement("strong", null, item.title || "Unnamed Item"),
      React.createElement("p", null, item.reason)
    ),
    React.createElement("div", { className: "relationship-meta" },
      React.createElement("span", null, item.stage),
      React.createElement("span", null, getEstimateAreaLabel(item.estimateType)),
      item.totalLabel ? React.createElement("span", null, item.totalLabel) : null,
      item.date ? React.createElement("span", null, formatSavedEstimateDate(item.date)) : null
    )
  );
}

function renderManualRelationshipEditor(
  relationshipItems,
  manualRelationships,
  manualRelationshipForm,
  manualRelationshipMessage,
  onRelationshipFormChange,
  onAddRelationship,
  onDeleteRelationship
) {
  const itemLookup = new Map(relationshipItems.map((item) => [item.key, item]));

  return React.createElement("section", { className: "manual-relationship-editor" },
    React.createElement("div", { className: "section-heading-row" },
      React.createElement("div", null,
        React.createElement("p", { className: "eyebrow" }, "Manual Links"),
        React.createElement("h3", null, "Edit Direct Links"),
        React.createElement("p", { className: "section-helper-text" },
          "Add explicit links between existing estimates and actuals, or remove manual links that no longer apply."
        )
      )
    ),
    React.createElement("form", { className: "manual-relationship-form", onSubmit: onAddRelationship },
      React.createElement("label", { className: "field" },
        React.createElement("span", null, "From"),
        React.createElement("select", {
          value: manualRelationshipForm.sourceKey,
          onChange: (event) => onRelationshipFormChange("sourceKey", event.target.value)
        },
          React.createElement("option", { value: "" }, "Choose estimate or actual"),
          relationshipItems.map((item) => React.createElement("option", { key: item.key, value: item.key },
            getRelationshipItemOptionLabel(item)
          ))
        )
      ),
      React.createElement("label", { className: "field" },
        React.createElement("span", null, "To"),
        React.createElement("select", {
          value: manualRelationshipForm.targetKey,
          onChange: (event) => onRelationshipFormChange("targetKey", event.target.value)
        },
          React.createElement("option", { value: "" }, "Choose estimate or actual"),
          relationshipItems.map((item) => React.createElement("option", { key: item.key, value: item.key },
            getRelationshipItemOptionLabel(item)
          ))
        )
      ),
      React.createElement("label", { className: "field manual-relationship-notes-field" },
        React.createElement("span", null, "Notes"),
        React.createElement("input", {
          value: manualRelationshipForm.notes,
          placeholder: "Optional reason for this link",
          onChange: (event) => onRelationshipFormChange("notes", event.target.value)
        })
      ),
      React.createElement("button", {
        type: "submit",
        className: "primary-button"
      }, "Add Link")
    ),
    manualRelationshipMessage ? React.createElement("p", { className: "success-text" }, manualRelationshipMessage) : null,
    React.createElement("div", { className: "manual-relationship-list" },
      manualRelationships.length
        ? manualRelationships.map((relationship) => renderManualRelationshipRow(
          relationship,
          itemLookup,
          onDeleteRelationship
        ))
        : React.createElement("p", { className: "empty-state-text" }, "No manual relationship links have been added yet.")
    )
  );
}

function renderManualRelationshipRow(relationship, itemLookup, onDeleteRelationship) {
  const sourceItem = itemLookup.get(relationship.sourceKey);
  const targetItem = itemLookup.get(relationship.targetKey);

  return React.createElement("article", { className: "manual-relationship-row", key: relationship.id },
    React.createElement("div", null,
      React.createElement("strong", null, "Direct Link"),
      React.createElement("p", null,
        `${sourceItem ? getRelationshipItemOptionLabel(sourceItem) : relationship.sourceKey} -> ${targetItem ? getRelationshipItemOptionLabel(targetItem) : relationship.targetKey}`
      ),
      relationship.notes ? React.createElement("small", null, relationship.notes) : null
    ),
    React.createElement("button", {
      type: "button",
      className: "danger-button compact-action-button",
      onClick: () => onDeleteRelationship(relationship.id)
    }, "Remove")
  );
}

function getRelationshipItemOptionLabel(item) {
  return `${item.stage} ${getEstimateAreaLabel(item.estimateType)} - ${item.title || "Unnamed"}${item.source === "actuals" ? " (Actuals)" : ""}`;
}

function buildEstimateRelationships(context, savedEstimates = [], actualsRecords = [], manualRelationships = []) {
  if (!context?.featureName && !context?.featureReference && !context?.changeName) {
    return { direct: [] };
  }

  const estimateItems = flattenRelationshipEstimateItems(savedEstimates);
  const actualItems = actualsRecords.map(buildActualRelationshipItem);
  const allItems = [...estimateItems, ...actualItems].filter(Boolean);
  const activeTypes = new Set((context.estimateTypes || []).map(normalizeEstimateType).filter(Boolean));
  const contextFeature = normalizeRelationshipValue(context.featureName);
  const contextReference = normalizeRelationshipValue(context.featureReference);
  const contextChangeName = normalizeRelationshipValue(context.changeName || context.title);

  const direct = [];
  const seenKeys = new Set();

  allItems.forEach((item) => {
    if (!item || seenKeys.has(item.key)) {
      return;
    }

    const sameFeature = contextFeature && normalizeRelationshipValue(item.featureName) === contextFeature;
    const sameReference = contextReference && normalizeRelationshipValue(item.featureReference) === contextReference;
    const sameChangeName = contextChangeName && normalizeRelationshipValue(item.title) === contextChangeName;
    const sameType = activeTypes.size === 0 || activeTypes.has(normalizeEstimateType(item.estimateType));
    const linkedEstimate = context.activeSavedEstimateId && item.linkedEstimateId === context.activeSavedEstimateId;

    if (((sameFeature || sameReference || sameChangeName) && sameType) || linkedEstimate) {
      seenKeys.add(item.key);
      direct.push({
        ...item,
        relationshipType: "direct",
        reason: linkedEstimate
          ? "Actuals are explicitly linked to this estimate."
          : sameReference
            ? "Same feature reference and technology."
            : sameFeature
              ? "Same feature name and technology."
              : "Same change name and technology."
      });
      return;
    }
  });

  return {
    direct: sortRelationshipItems(direct)
  };
}

function buildManualOnlyRelationships(manualRelationships = [], savedEstimates = [], actualsRecords = [], context = {}) {
  const allItems = buildRelationshipSelectableItems(savedEstimates, actualsRecords);
  const itemsByKey = new Map(allItems.map((item) => [item.key, item]));
  const contextKeys = getContextRelationshipKeys(context, allItems);
  const direct = [];

  manualRelationships.forEach((relationship) => {
    const matchesContext = contextKeys.size === 0 ||
      contextKeys.has(relationship.sourceKey) ||
      contextKeys.has(relationship.targetKey);
    if (!matchesContext) {
      return;
    }
    const relatedKey = contextKeys.has(relationship.sourceKey) ? relationship.targetKey : relationship.sourceKey;
    const item = itemsByKey.get(relatedKey) || itemsByKey.get(relationship.targetKey) || itemsByKey.get(relationship.sourceKey);
    if (!item) {
      return;
    }
    const relationshipItem = {
      ...item,
      key: `${item.key}-${relationship.id}`,
      relationshipType: "direct",
      reason: relationship.notes || "Manually added direct relationship."
    };
    direct.push(relationshipItem);
  });

  return {
    direct: sortRelationshipItems(direct)
  };
}

function buildRelationshipSelectableItems(savedEstimates = [], actualsRecords = []) {
  return [
    ...flattenRelationshipEstimateItems(savedEstimates),
    ...actualsRecords.map(buildActualRelationshipItem).filter(Boolean)
  ].sort((left, right) => (
    String(left.title || "").localeCompare(String(right.title || "")) ||
    String(left.stage || "").localeCompare(String(right.stage || ""))
  ));
}

function getContextRelationshipKeys(context = {}, allItems = []) {
  const keys = new Set();
  if (context.activeSavedEstimateId) {
    allItems
      .filter((item) => item.estimateId === context.activeSavedEstimateId || item.linkedEstimateId === context.activeSavedEstimateId)
      .forEach((item) => keys.add(item.key));
  }
  return keys;
}

function flattenRelationshipEstimateItems(savedEstimates = []) {
  return savedEstimates.flatMap((estimate) => getSavedEstimateAreas(estimate).map((estimateType) => {
    const areaEstimate = estimate.payload?.[estimateType]?.estimate || {};
    const total = areaEstimate.totalPersonDaysWithInnovation ?? areaEstimate.totalPersonDays;
    return {
      key: `estimate-${estimate.id}-${estimateType}`,
      source: "estimate",
      estimateId: estimate.id,
      stage: estimate.estimateLevel || estimate.payload?.estimateLevel || "Estimate",
      estimateType,
      title: estimate.changeName,
      featureName: getSavedEstimateFeatureName(estimate),
      featureReference: getSavedEstimateFeatureReference(estimate),
      featureLink: getSavedEstimateFeatureLink(estimate),
      totalValue: Number(total),
      totalLabel: total !== undefined ? formatPersonDays(total) : "",
      date: estimate.updatedAt || estimate.createdAt || estimate.payload?.savedAt || ""
    };
  }));
}

function buildActualRelationshipItem(record) {
  const estimateType = normalizeEstimateType(record?.linkedEstimateType || getActualRecordTechnology(record));
  if (!record || !estimateType) {
    return null;
  }

  const personDays = record.numberOfPersonDays;
  return {
    key: `actual-${record.id}`,
    source: "actuals",
    linkedEstimateId: record.linkedEstimateId || "",
    stage: "Actuals",
    estimateType,
    title: getActualRecordChangeName(record),
    featureName: getActualRecordFeatureName(record),
    featureReference: getActualRecordFeatureReference(record),
    featureLink: getActualRecordFeatureLink(record),
    totalValue: Number(personDays),
    totalLabel: personDays ? `${personDays} PD actual` : `${getActualRecordSprints(record) || "-"} sprints actual`,
    date: record.updatedAt || record.createdAt || ""
  };
}

function sortRelationshipItems(items) {
  const stageOrder = {
    "Level 0": 0,
    "Level 1": 1,
    "Level 2": 2,
    Actuals: 3
  };

  return [...items].sort((left, right) => (
    (stageOrder[left.stage] ?? 9) - (stageOrder[right.stage] ?? 9) ||
    getSavedEstimateTimestamp({ updatedAt: right.date }) - getSavedEstimateTimestamp({ updatedAt: left.date })
  ));
}

function normalizeRelationshipValue(value) {
  return String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function relationshipWords(value) {
  const stopWords = new Set(["the", "and", "for", "with", "change", "changes", "digital", "service", "native", "react", "level"]);
  return new Set(String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 2 && !stopWords.has(word)));
}

function countRelationshipWordOverlap(leftWords, rightWords) {
  let count = 0;
  leftWords.forEach((word) => {
    if (rightWords.has(word)) {
      count += 1;
    }
  });
  return count;
}

function normalizeEstimateType(value = "") {
  const normalized = String(value || "").trim().toLowerCase();
  if (["service", "services", "digital service", "digital service change"].includes(normalized)) {
    return "service";
  }
  if (["native", "digital native", "digital native change"].includes(normalized)) {
    return "native";
  }
  if (["react", "digital react", "digital react change"].includes(normalized)) {
    return "react";
  }
  return "";
}

function getChangeTypeKeyForEstimateType(estimateType) {
  if (estimateType === "service") {
    return "Service Changes";
  }
  if (estimateType === "native") {
    return "Native Change";
  }
  return "React Change";
}

function findActualRecordForSavedEstimate(savedEstimate, estimateType, actualsRecords) {
  const estimateId = savedEstimate?.id || "";
  const featureName = getSavedEstimateFeatureName(savedEstimate).toLowerCase();
  const changeName = String(savedEstimate?.changeName || "").toLowerCase();
  const featureReference = getSavedEstimateFeatureReference(savedEstimate).toLowerCase();

  return actualsRecords.find((record) => (
    record.linkedEstimateId === estimateId &&
    (!estimateType || record.linkedEstimateType === estimateType)
  )) || actualsRecords.find((record) => {
    const sameType = !estimateType || getActualRecordTechnology(record).toLowerCase() === getEstimateAreaLabel(estimateType).toLowerCase();
    const sameReference = featureReference && getActualRecordFeatureReference(record).toLowerCase() === featureReference;
    const sameFeatureAndChange = featureName &&
      getActualRecordFeatureName(record).toLowerCase() === featureName &&
      changeName &&
      getActualRecordChangeName(record).toLowerCase() === changeName;
    return sameType && (sameReference || sameFeatureAndChange);
  });
}

function formatActualsPrefillNumber(value) {
  if (value === undefined || value === null || value === "") {
    return "";
  }

  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? String(Math.round(numberValue * 10) / 10) : String(value);
}

function getActualRecordFeatureName(record) {
  return record?.featureName || record?.description || "";
}

function getActualRecordFeatureReference(record) {
  return record?.featureReference || record?.dpmDigiLink || "";
}

function getActualRecordFeatureLink(record) {
  return record?.featureLink || "";
}

function getActualRecordChangeName(record) {
  return record?.changeName || record?.description || "";
}

function getActualRecordTechnology(record) {
  const technology = record?.technology || record?.technologyChannel || "";
  return technology === "Services" ? "Service" : technology;
}

function getActualRecordSprints(record) {
  return record?.numberOfSprints || record?.actualsSprints || "";
}

function renderEstimateGovernanceCard(
  estimateGovernance,
  onUpdateGovernance
) {
  const isApprovedAtBoard = estimateGovernance.status === "Approved at Board";

  return React.createElement("section", { className: "card estimate-governance-card" },
    React.createElement("div", { className: "estimate-governance-header" },
      React.createElement("div", null,
        React.createElement("p", { className: "eyebrow" }, "Estimate Governance"),
        React.createElement("h2", null, "Governance State"),
        React.createElement("p", { className: "governance-helper-text" },
          "Confirm where this estimate is in the review and approval lifecycle."
        )
      ),
      React.createElement("div", { className: "governance-current-state" },
        React.createElement("span", null, "Current State"),
        React.createElement("strong", null, estimateGovernance.status || "Draft")
      )
    ),
    React.createElement("div", { className: "estimate-governance-grid" },
      React.createElement("div", { className: "governance-status-panel" },
        React.createElement("span", { className: "governance-field-label" }, "Estimate Status"),
        React.createElement("div", { className: "governance-status-options" },
          estimateGovernanceStatusOptions.map((status) => React.createElement("button", {
            key: status,
            type: "button",
            className: `governance-status-card${estimateGovernance.status === status ? " is-selected" : ""}`,
            onClick: () => onUpdateGovernance("status", status)
          },
            React.createElement("span", { className: "governance-status-dot" }),
            React.createElement("strong", null, status),
            React.createElement("small", null, getGovernanceStatusDescription(status))
          ))
        )
      ),
      React.createElement("label", { className: `field governance-field${isApprovedAtBoard ? "" : " is-disabled"}` },
        React.createElement("span", null, "Board Approval Date"),
        React.createElement("input", {
          type: "date",
          value: estimateGovernance.approvalDate || "",
          disabled: !isApprovedAtBoard,
          required: isApprovedAtBoard,
          onChange: (event) => onUpdateGovernance("approvalDate", event.target.value)
        }),
        isApprovedAtBoard ? React.createElement("small", null, "Required once the estimate is approved at board.") : null
      ),
      React.createElement("label", { className: "field governance-field governance-notes-field" },
        React.createElement("span", null, "Notes"),
        React.createElement("textarea", {
          value: estimateGovernance.notes || "",
          placeholder: "Add internal estimate control notes. These notes are saved but do not appear in PDFs.",
          rows: 4,
          onChange: (event) => onUpdateGovernance("notes", event.target.value)
        })
      )
    )
  );
}

function getGovernanceStatusDescription(status) {
  if (status === "Approved at Board") {
    return "Final approval captured with board date.";
  }
  if (status === "Awaiting Review") {
    return "Ready for challenge, review, and sign-off.";
  }
  return "Working version, not yet submitted for review.";
}

function renderLevelZeroEstimateControls(
  canSaveLevelZeroEstimate,
  canPrintLevelZeroEstimate,
  onSaveEstimate,
  onPrintEstimate,
  onSeeAllEstimates,
  onProgressToNextLevel,
  saveMessage,
  saveConfirmation,
  onDismissSaveConfirmation
) {
  return React.createElement("section", { className: "card level-zero-bottom-controls" },
    saveConfirmation ? React.createElement("div", { className: "save-confirmation-banner", role: "status" },
      React.createElement("strong", null, "Estimate Saved"),
      React.createElement("span", null, saveConfirmation),
      React.createElement("button", {
        type: "button",
        className: "save-confirmation-dismiss",
        onClick: onDismissSaveConfirmation,
      "aria-label": "Dismiss save confirmation"
      }, "Close")
    ) : null,
    React.createElement("section", { className: "level-zero-actions-card" },
      React.createElement("div", { className: "level-zero-panel-heading" },
        React.createElement("p", { className: "eyebrow" }, "Estimate Controls"),
        React.createElement("h2", null, "Manage Level 0")
      ),
      React.createElement("div", { className: "level-zero-button-row" },
        React.createElement("button", {
          type: "button",
          className: "level-zero-control-button level-zero-save-button",
          disabled: !canSaveLevelZeroEstimate,
          onClick: onSaveEstimate
        },
          React.createElement("strong", null, "Save Estimate"),
          React.createElement("small", null, "Keep the generated estimate")
        ),
        React.createElement("button", {
          type: "button",
          className: "level-zero-control-button level-zero-secondary-action",
          disabled: !canPrintLevelZeroEstimate,
          onClick: onPrintEstimate
        },
          React.createElement("strong", null, "Print Preview"),
          React.createElement("small", null, "Show a version that can be saved as a PDF or printed")
        ),
        React.createElement("button", {
          type: "button",
          className: "level-zero-control-button level-zero-secondary-action",
          onClick: onSeeAllEstimates
        },
          React.createElement("strong", null, "Saved L0 Estimates"),
          React.createElement("small", null, "Open saved work")
        ),
        React.createElement("button", {
          type: "button",
          className: "level-zero-control-button level-zero-secondary-action",
          onClick: onProgressToNextLevel
        },
          React.createElement("strong", null, "Progress to Next Level"),
          React.createElement("small", null, "Move this estimate to Level 1")
        )
      ),
      saveMessage ? React.createElement("p", { className: "level-zero-save-message" }, saveMessage) : null
    )
  );
}

function renderLevelOneEstimateControls(
  estimateLevel,
  canUseControls,
  onSaveEstimate,
  onPrintEstimate,
  onSeeAllEstimates,
  onProgressToNextLevel
) {
  const canProgress = estimateLevel !== "Level 2";

  return React.createElement("section", { className: "card level-zero-bottom-controls level-one-bottom-controls" },
    React.createElement("section", { className: "level-zero-actions-card" },
      React.createElement("div", { className: "level-zero-panel-heading" },
        React.createElement("p", { className: "eyebrow" }, "Estimate Controls"),
        React.createElement("h2", null, `Manage ${estimateLevel}`)
      ),
      React.createElement("div", { className: "level-zero-button-row" },
        React.createElement("button", {
          type: "button",
          className: "level-zero-control-button level-zero-save-button",
          disabled: !canUseControls,
          onClick: onSaveEstimate
        },
          React.createElement("strong", null, "Save Estimate"),
          React.createElement("small", null, "Keep the generated estimate")
        ),
        React.createElement("button", {
          type: "button",
          className: "level-zero-control-button level-zero-secondary-action",
          disabled: !canUseControls,
          onClick: onPrintEstimate
        },
          React.createElement("strong", null, "Print Preview"),
          React.createElement("small", null, "Show a version that can be saved as a PDF or printed")
        ),
        React.createElement("button", {
          type: "button",
          className: "level-zero-control-button level-zero-secondary-action",
          onClick: onSeeAllEstimates
        },
          React.createElement("strong", null, `Saved ${estimateLevel.replace("Level ", "L")} Estimates`),
          React.createElement("small", null, "Open saved work")
        ),
        React.createElement("button", {
          type: "button",
          className: "level-zero-control-button level-zero-secondary-action",
          disabled: !canProgress,
          onClick: onProgressToNextLevel
        },
          React.createElement("strong", null, "Progress to Next Level"),
          React.createElement("small", null, canProgress ? "Move this estimate to Level 2" : "Already at the highest level")
        )
      )
    )
  );
}

function renderLevelZeroSavedEstimatesModal(
  estimateLevel,
  modalMode,
  savedEstimates,
  selectedEstimateType,
  onSelectEstimateType,
  savedEstimateSearchTerm,
  onSearchEstimate,
  isLoading,
  modalError,
  onOpenEstimate,
  onDeleteEstimate,
  onClose
) {
  const matchingEstimates = filterSavedEstimates(savedEstimates, savedEstimateSearchTerm, selectedEstimateType);
  const filteredEstimates = selectedEstimateType
    ? matchingEstimates
      .sort(compareSavedEstimateDates)
    : [];
  const hasSavedEstimateSearch = Boolean(savedEstimateSearchTerm.trim());
  const selectedEstimateTypeLabel = selectedEstimateType ? getEstimateAreaLabel(selectedEstimateType) : "";

  return React.createElement("div", { className: "modal-backdrop", role: "presentation" },
    React.createElement("section", { className: "saved-estimates-modal", role: "dialog", "aria-modal": "true", "aria-label": "Saved Level 0 estimates" },
      React.createElement("div", { className: "modal-header" },
        React.createElement("div", null,
          React.createElement("p", { className: "eyebrow" }, estimateLevel),
          React.createElement("h2", null, selectedEstimateType
            ? `${selectedEstimateTypeLabel} Estimates`
            : "Choose Estimate Type"
          )
        ),
        React.createElement("button", {
          type: "button",
          className: "secondary-button",
          onClick: onClose
        }, "Close")
      ),
      isLoading ? React.createElement("p", { className: "placeholder-copy" }, "Loading saved estimates...") : null,
      modalError ? React.createElement("p", { className: "modal-error-text" }, modalError) : null,
      !isLoading && !savedEstimates.length ? React.createElement("p", { className: "placeholder-copy" },
        `No ${estimateLevel} estimates have been saved yet.`
      ) : null,
      !isLoading && savedEstimates.length && !selectedEstimateType ? renderSavedEstimateTypeChooser(
        savedEstimates,
        onSelectEstimateType
      ) : null,
      !isLoading && savedEstimates.length && selectedEstimateType ? React.createElement(React.Fragment, null,
        React.createElement("div", { className: "saved-estimates-subheader" },
          React.createElement("p", null, `${filteredEstimates.length} ${selectedEstimateTypeLabel} estimate${filteredEstimates.length === 1 ? "" : "s"} shown. Newest estimates are shown first.`),
          React.createElement("button", {
            type: "button",
            className: "secondary-button",
            onClick: () => {
              onSearchEstimate("");
              onSelectEstimateType("");
            }
          }, "Change Type")
        ),
        renderSavedEstimateSearch(savedEstimateSearchTerm, onSearchEstimate, hasSavedEstimateSearch),
        !filteredEstimates.length ? React.createElement("p", { className: "placeholder-copy" },
          hasSavedEstimateSearch
            ? `No saved ${selectedEstimateTypeLabel} estimates match "${savedEstimateSearchTerm}".`
            : `No saved ${selectedEstimateTypeLabel} estimates are available for ${estimateLevel}.`
        ) : React.createElement("div", { className: "saved-estimates-list" },
          filteredEstimates.map((estimate) => renderSavedLevelZeroEstimateRow(
            estimate,
            false,
            onOpenEstimate,
            onDeleteEstimate,
            selectedEstimateType
          ))
        )
      ) : null
    )
  );
}

function renderSavedEstimateTypeChooser(savedEstimates, onSelectEstimateType) {
  return React.createElement("div", { className: "saved-estimate-type-grid" },
    ["service", "native", "react"].map((estimateType) => {
      const estimateCount = savedEstimates.filter((estimate) => estimateHasAreaEstimate(estimate, estimateType)).length;
      return React.createElement("button", {
        key: estimateType,
        type: "button",
        className: "saved-estimate-type-card",
        onClick: () => onSelectEstimateType(estimateType)
      },
        React.createElement("span", null, getEstimateAreaLabel(estimateType)),
        React.createElement("strong", null, estimateCount),
        React.createElement("small", null, estimateCount === 1 ? "Saved estimate" : "Saved estimates")
      );
    })
  );
}

function renderSavedEstimateSearch(savedEstimateSearchTerm, onSearchEstimate, hasSavedEstimateSearch) {
  return React.createElement("div", { className: "saved-estimate-search-panel" },
    React.createElement("label", { className: "field saved-estimate-search-field" },
      React.createElement("span", null, "Search Saved Estimates"),
      React.createElement("input", {
        type: "search",
        value: savedEstimateSearchTerm,
        placeholder: "Search by change name, level, type, date, total, or summary",
        onChange: (event) => onSearchEstimate(event.target.value)
      })
    ),
    React.createElement("button", {
      type: "button",
      className: "secondary-button",
      disabled: !hasSavedEstimateSearch,
      onClick: () => onSearchEstimate("")
    }, "Clear Search")
  );
}

function renderSavedLevelZeroEstimateRow(estimate, canDelete, onOpenEstimate, onDeleteEstimate, selectedEstimateType = "") {
  const areaEstimate = selectedEstimateType ? estimate.payload?.[selectedEstimateType]?.estimate : null;
  const featureName = getSavedEstimateFeatureName(estimate);
  const featureReference = getSavedEstimateFeatureReference(estimate);
  const featureLink = getSavedEstimateFeatureLink(estimate);
  return React.createElement("article", { className: "saved-estimate-row", key: estimate.id },
    React.createElement("div", null,
      React.createElement("h3", null, estimate.changeName),
      React.createElement("p", null, `Feature: ${featureName || "Unassigned"}`),
      featureReference ? React.createElement("p", null, `Feature Reference: ${featureReference}`) : null,
      featureLink ? React.createElement("p", null,
        "Feature Link: ",
        React.createElement("a", { href: featureLink, target: "_blank", rel: "noreferrer" }, featureLink)
      ) : null,
      React.createElement("p", null, `Saved: ${formatSavedEstimateDate(estimate.updatedAt || estimate.createdAt)}`),
      React.createElement("p", null, estimate.storageSource === "local" ? "Storage: This browser" : "Storage: Server"),
      React.createElement("p", null, selectedEstimateType
        ? `${getEstimateAreaLabel(selectedEstimateType)} total: ${areaEstimate?.totalPersonDays !== undefined ? formatPersonDays(areaEstimate.totalPersonDays) : "Estimate total not available"}`
        : getSavedEstimateSummary(estimate.payload)
      )
    ),
    React.createElement("div", { className: "saved-estimate-actions" },
      React.createElement("button", {
        type: "button",
        className: "primary-button",
        onClick: () => onOpenEstimate(estimate, selectedEstimateType)
      }, "Open"),
      canDelete ? React.createElement("button", {
        type: "button",
        className: "danger-button",
        onClick: () => onDeleteEstimate(estimate.id)
      }, "Delete") : null
    )
  );
}

function getSavedEstimateFinancialYear(estimate) {
  return String(estimate.payload?.service?.formData?.fy || estimate.payload?.fy || "").trim();
}

function buildFinancialYearExcelSheets(estimates) {
  const headers = ["FY", "Portfolio", "Prioritised", "Change Name", "Feature Name", "Feature Reference", "Technology", "Total Effort (PD)", "Lower Range (PD)", "Upper Range (PD)", "Feature Link", "Feature Notes", "Estimate Completed By", "Saved At (UTC)"];
  return estimateLevelOptions.map((level) => ({
    name: level,
    widths: [14, 25, 14, 40, 32, 24, 18, 20, 20, 20, 40, 50, 25, 27],
    rows: [headers, ...estimates.filter((estimate) => estimate.estimateLevel === level).flatMap((estimate) => {
      const form = estimate.payload?.service?.formData || {};
      const areas = getSavedEstimateAreas(estimate);
      return (areas.length ? areas : [""]).map((area) => {
        const result = estimate.payload?.[area]?.estimate || {};
        const number = (value) => typeof value === "number" && Number.isFinite(value) ? value : "";
        return [getSavedEstimateFinancialYear(estimate) || "FY not set", form.portfolio || "", form.prioritised || "",
          estimate.changeName || "", getSavedEstimateFeatureName(estimate), getSavedEstimateFeatureReference(estimate),
          area ? getEstimateAreaLabel(area) : "", number(result.totalPersonDays), number(result.rangeMin), number(result.rangeMax),
          getSavedEstimateFeatureLink(estimate), getSavedEstimateFeatureNotes(estimate), form.estimateCompletedBy || "",
          estimate.updatedAt || estimate.createdAt || estimate.payload?.savedAt || ""];
      });
    })]
  }));
}

function downloadFinancialYearExcel(estimates, selectedYear) {
  const bytes = buildExcelWorkbook(buildFinancialYearExcelSheets(estimates));
  const blob = new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const year = selectedYear === "all" ? "all-years" : selectedYear ? selectedYear.replace(/[^0-9a-z-]/gi, "-") : "fy-not-set";
  link.href = url;
  link.download = `EstiMate-${year}-${new Date().toISOString().slice(0, 10)}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function EstimateAdminFinancialYearView({ savedEstimates, onOpenEstimate }) {
  const [selectedYear, setSelectedYear] = useState("all");
  const estimates = savedEstimates.filter((estimate) => estimateLevelOptions.includes(estimate.estimateLevel));
  const years = [...new Set(["25/26", "26/27", ...estimates.map(getSavedEstimateFinancialYear).filter(Boolean)])].sort();
  if (estimates.some((estimate) => !getSavedEstimateFinancialYear(estimate))) years.push("");
  const visibleYears = selectedYear === "all" ? years : years.filter((year) => year === selectedYear);
  const exportEstimates = estimates.filter((estimate) => selectedYear === "all" || getSavedEstimateFinancialYear(estimate) === selectedYear);
  return React.createElement("div", { className: "estimate-admin-fy-view" },
    React.createElement("label", { className: "field" },
      React.createElement("span", null, "Financial Year"),
      React.createElement("select", { value: selectedYear, onChange: (event) => setSelectedYear(event.target.value) },
        React.createElement("option", { value: "all" }, "All financial years"),
        years.map((year) => React.createElement("option", { key: year, value: year }, year || "FY not set"))
      )
    ),
    React.createElement("div", { className: "saved-estimates-subheader" },
      React.createElement("p", null, `${exportEstimates.length} estimates included in the Excel download.`),
      React.createElement("button", {
        type: "button",
        className: "primary-button",
        disabled: !exportEstimates.length,
        onClick: () => downloadFinancialYearExcel(exportEstimates, selectedYear)
      }, "Download Excel")
    ),
    visibleYears.map((year) => {
      const yearEstimates = estimates.filter((estimate) => getSavedEstimateFinancialYear(estimate) === year);
      return React.createElement("section", { className: "estimate-admin-feature-card", key: year },
        React.createElement("div", { className: "saved-estimates-subheader" },
          React.createElement("h3", null, year ? `FY ${year}` : "FY not set"),
          React.createElement("p", null, `${yearEstimates.length} saved estimate${yearEstimates.length === 1 ? "" : "s"}`)
        ),
        estimateLevelOptions.map((level) => {
          const levelEstimates = yearEstimates.filter((estimate) => estimate.estimateLevel === level);
          return React.createElement("section", { key: level },
            React.createElement("h4", null, `${level} (${levelEstimates.length})`),
            levelEstimates.length ? React.createElement("div", { className: "saved-estimates-list" },
              levelEstimates.map((estimate) => renderSavedLevelZeroEstimateRow(estimate, false, onOpenEstimate))
            ) : React.createElement("p", { className: "placeholder-copy" }, `No ${level} estimates saved for this financial year.`)
          );
        })
      );
    })
  );
}

function renderEstimateAdminModal(
  modalMode,
  savedEstimates,
  actualsRecords,
  selectedEstimateLevel,
  onSelectEstimateLevel,
  selectedEstimateType,
  onSelectEstimateType,
  adminTableTab,
  onSelectAdminTableTab,
  adminTableMessage,
  isLoading,
  modalError,
  onOpenEstimate,
  onUpdateEstimateField,
  onUpdateActualField,
  onUpdateRelationshipField,
  onSaveEstimateRow,
  onSaveActualRow,
  onSaveRelationshipRow,
  manualRelationships,
  manualRelationshipForm,
  manualRelationshipMessage,
  onRelationshipFormChange,
  onAddRelationship,
  adminPasscodeInput,
  onUpdateAdminPasscode,
  adminLoginError,
  onSubmitAdminLogin,
  onDeleteEstimate,
  onDeleteActual,
  onDeleteRelationship,
  onClose,
  selectedFinancialYear,
  onSelectFinancialYear
) {
  const modalTitle = modalMode === "admin-login"
    ? "Admin Login"
    : modalMode === "admin-open"
    ? "Open Estimate"
    : modalMode === "admin-fy"
      ? "View by Financial Year"
    : modalMode === "admin-feature"
      ? "View by Feature"
      : modalMode === "admin-table"
        ? "Edit Estimate Table"
        : "View Estimate Data";
  const sortedEstimates = [...savedEstimates].sort(compareSavedEstimateDates);
  const filteredByLevel = selectedEstimateLevel
    ? sortedEstimates.filter((estimate) => estimate.estimateLevel === selectedEstimateLevel)
    : [];
  const filteredByType = selectedEstimateType
    ? filteredByLevel.filter((estimate) => estimateHasAreaEstimate(estimate, selectedEstimateType))
    : [];

  return React.createElement("div", { className: "modal-backdrop", role: "presentation" },
    React.createElement("section", {
      className: `saved-estimates-modal estimate-admin-modal${modalMode === "admin-table" ? " estimate-admin-modal-fullscreen" : ""}`,
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "Estimate Admin"
    },
      React.createElement("div", { className: "modal-header" },
        React.createElement("div", null,
          React.createElement("p", { className: "eyebrow" }, "Estimate Admin"),
          React.createElement("h2", null, modalTitle)
        ),
        React.createElement("button", {
          type: "button",
          className: "secondary-button",
          onClick: onClose
        }, "Close")
      ),
      isLoading ? React.createElement("p", { className: "placeholder-copy" }, "Loading saved estimates...") : null,
      modalError ? React.createElement("p", { className: "modal-error-text" }, modalError) : null,
      modalMode === "admin-login" ? renderEstimateAdminLogin(
        adminPasscodeInput,
        onUpdateAdminPasscode,
        adminLoginError,
        onSubmitAdminLogin
      ) : null,
      modalMode !== "admin-login" && !isLoading && !sortedEstimates.length ? React.createElement("p", { className: "placeholder-copy" },
        "No estimates have been saved yet."
      ) : null,
      !isLoading && modalMode === "admin-table" ? renderEstimateAdminEditableTable(
        sortedEstimates,
        actualsRecords,
        adminTableTab,
        onSelectAdminTableTab,
        adminTableMessage,
        onUpdateEstimateField,
        onUpdateActualField,
        onUpdateRelationshipField,
        onSaveEstimateRow,
        onSaveActualRow,
        onSaveRelationshipRow,
        onDeleteEstimate,
        onDeleteActual,
        onDeleteRelationship,
        manualRelationships,
        manualRelationshipForm,
        manualRelationshipMessage,
        onRelationshipFormChange,
        onAddRelationship,
        selectedFinancialYear,
        onSelectFinancialYear
      ) : null,
      !isLoading && modalMode === "admin-fy" ? React.createElement(EstimateAdminFinancialYearView, {
        savedEstimates: sortedEstimates,
        onOpenEstimate
      }) : null,
      !isLoading && sortedEstimates.length && modalMode === "admin-data" ? renderEstimateAdminDataView(sortedEstimates, actualsRecords) : null,
      !isLoading && sortedEstimates.length && modalMode === "admin-feature" ? renderEstimateAdminFeatureView(
        sortedEstimates,
        actualsRecords,
        onOpenEstimate,
        onDeleteEstimate
      ) : null,
      !isLoading && sortedEstimates.length && modalMode === "admin-open" ? React.createElement(React.Fragment, null,
        !selectedEstimateLevel ? renderEstimateAdminLevelChooser(sortedEstimates, onSelectEstimateLevel) : null,
        selectedEstimateLevel && !selectedEstimateType ? React.createElement(React.Fragment, null,
          React.createElement("div", { className: "saved-estimates-subheader" },
            React.createElement("p", null, `${filteredByLevel.length} ${selectedEstimateLevel} estimate${filteredByLevel.length === 1 ? "" : "s"} saved.`),
            React.createElement("button", {
              type: "button",
              className: "secondary-button",
              onClick: () => onSelectEstimateLevel("")
            }, "Change Level")
          ),
          renderSavedEstimateTypeChooser(filteredByLevel, onSelectEstimateType)
        ) : null,
        selectedEstimateLevel && selectedEstimateType ? React.createElement(React.Fragment, null,
          React.createElement("div", { className: "saved-estimates-subheader" },
            React.createElement("p", null, `${filteredByType.length} ${selectedEstimateLevel} ${getEstimateAreaLabel(selectedEstimateType)} estimate${filteredByType.length === 1 ? "" : "s"} saved. Newest estimates are shown first.`),
            React.createElement("div", { className: "estimate-admin-subheader-actions" },
              React.createElement("button", {
                type: "button",
                className: "secondary-button",
                onClick: () => onSelectEstimateType("")
              }, "Change Type"),
              React.createElement("button", {
                type: "button",
                className: "secondary-button",
                onClick: () => {
                  onSelectEstimateType("");
                  onSelectEstimateLevel("");
                }
              }, "Change Level")
            )
          ),
          !filteredByType.length ? React.createElement("p", { className: "placeholder-copy" },
            `No saved ${selectedEstimateLevel} ${getEstimateAreaLabel(selectedEstimateType)} estimates are available.`
          ) : React.createElement("div", { className: "saved-estimates-list" },
            filteredByType.map((estimate) => renderSavedLevelZeroEstimateRow(
              estimate,
              false,
              onOpenEstimate,
              onDeleteEstimate,
              selectedEstimateType
            ))
          )
        ) : null
      ) : null
    )
  );
}

function renderEstimateAdminLogin(
  passcodeValue,
  onUpdatePasscode,
  loginError,
  onSubmitLogin
) {
  return React.createElement("form", { className: "estimate-admin-login-form", onSubmit: onSubmitLogin },
    React.createElement("div", { className: "estimate-admin-login-card" },
      React.createElement("p", { className: "eyebrow" }, "Restricted Area"),
      React.createElement("h3", null, "Enter Admin Passcode"),
      React.createElement("p", null,
        "Estimate Admin contains editable saved estimate and actuals data. Enter the admin passcode to continue."
      ),
      React.createElement("label", { className: "field" },
        React.createElement("span", null, "Admin Passcode"),
        React.createElement("input", {
          type: "password",
          value: passcodeValue,
          autoFocus: true,
          placeholder: "Enter passcode",
          onChange: (event) => onUpdatePasscode(event.target.value)
        })
      ),
      loginError ? React.createElement("p", { className: "modal-error-text" }, loginError) : null,
      React.createElement("button", {
        type: "submit",
        className: "primary-button"
      }, "Login To Admin Console")
    )
  );
}

function renderEstimateAdminLevelChooser(savedEstimates, onSelectEstimateLevel) {
  return React.createElement("div", { className: "saved-estimate-type-grid estimate-admin-level-grid" },
    estimateLevelOptions.map((estimateLevel) => {
      const estimateCount = savedEstimates.filter((estimate) => estimate.estimateLevel === estimateLevel).length;
      return React.createElement("button", {
        key: estimateLevel,
        type: "button",
        className: "saved-estimate-type-card",
        onClick: () => onSelectEstimateLevel(estimateLevel)
      },
        React.createElement("span", null, estimateLevel),
        React.createElement("strong", null, estimateCount),
        React.createElement("small", null, estimateCount === 1 ? "Saved estimate" : "Saved estimates")
      );
    })
  );
}

function renderEstimateAdminEditableTable(
  savedEstimates,
  actualsRecords = [],
  activeTab,
  onSelectTab,
  adminTableMessage,
  onUpdateEstimateField,
  onUpdateActualField,
  onUpdateRelationshipField,
  onSaveEstimateRow,
  onSaveActualRow,
  onSaveRelationshipRow,
  onDeleteEstimate,
  onDeleteActual,
  onDeleteRelationship,
  manualRelationships = [],
  manualRelationshipForm = defaultManualRelationshipForm,
  manualRelationshipMessage = "",
  onRelationshipFormChange,
  onAddRelationship,
  selectedFinancialYear = "all",
  onSelectFinancialYear
) {
  const selectedTab = adminEstimateTableTabs.includes(activeTab) ? activeTab : "Level 0";
  const financialYears = [...new Set(["25/26", "26/27", ...savedEstimates.map(getSavedEstimateFinancialYear).filter(Boolean)])].sort();
  const yearEstimates = selectedFinancialYear === "all" ? savedEstimates
    : savedEstimates.filter((estimate) => getSavedEstimateFinancialYear(estimate) === selectedFinancialYear);
  const levelEstimates = yearEstimates.filter((estimate) => estimate.estimateLevel === selectedTab);
  const visibleRowCount = selectedTab === "Actuals"
    ? actualsRecords.length
    : levelEstimates.length;

  return React.createElement("div", { className: "estimate-admin-table-editor" },
    selectedTab !== "Actuals" ? React.createElement("label", { className: "field" },
      React.createElement("span", null, "View by FY"),
      React.createElement("select", { value: selectedFinancialYear, onChange: (event) => onSelectFinancialYear(event.target.value) },
        React.createElement("option", { value: "all" }, "All financial years"),
        financialYears.map((year) => React.createElement("option", { key: year, value: year }, year)),
        React.createElement("option", { value: "" }, "FY not set")
      )
    ) : null,
    React.createElement("div", { className: "estimate-admin-table-tabs", role: "tablist", "aria-label": "Editable estimate tables" },
      adminEstimateTableTabs.map((tabName) => {
        const count = tabName === "Actuals"
          ? actualsRecords.length
          : yearEstimates.filter((estimate) => estimate.estimateLevel === tabName).length;
        return React.createElement("button", {
          key: tabName,
          type: "button",
          className: `estimate-admin-table-tab${selectedTab === tabName ? " active" : ""}`,
          onClick: () => onSelectTab(tabName)
        },
          React.createElement("span", null, tabName),
          React.createElement("strong", null, count)
        );
      })
    ),
    React.createElement("div", { className: "saved-estimates-subheader estimate-admin-table-subheader" },
      React.createElement("p", null, `${visibleRowCount} ${selectedTab} record${visibleRowCount === 1 ? "" : "s"} available to edit.`),
      React.createElement("span", null, "Edit the row, then press Save Row.")
    ),
    adminTableMessage ? React.createElement("p", { className: "success-text" }, adminTableMessage) : null,
    selectedTab === "Actuals"
      ? renderActualsEditableTable(actualsRecords, onUpdateActualField, onSaveActualRow, onDeleteActual)
      : renderSavedEstimatesEditableTable(levelEstimates, onUpdateEstimateField, onSaveEstimateRow, onDeleteEstimate)
  );
}

function renderRelationshipsEditableTable(
  relationshipItems,
  manualRelationships,
  manualRelationshipForm,
  manualRelationshipMessage,
  onRelationshipFormChange,
  onAddRelationship,
  onUpdateRelationshipField,
  onSaveRelationshipRow,
  onDeleteRelationship
) {
  return React.createElement("div", { className: "estimate-admin-relationship-table" },
    renderAdminRelationshipAddForm(
      relationshipItems,
      manualRelationshipForm,
      manualRelationshipMessage,
      onRelationshipFormChange,
      onAddRelationship
    ),
    !manualRelationships.length
      ? React.createElement("p", { className: "placeholder-copy" }, "No manual direct links have been saved yet.")
      : React.createElement("div", { className: "estimate-admin-edit-table-wrap" },
        React.createElement("table", { className: "estimate-admin-edit-table" },
          React.createElement("thead", null,
            React.createElement("tr", null,
              React.createElement("th", null, "From"),
              React.createElement("th", null, "To"),
              React.createElement("th", null, "Notes"),
              React.createElement("th", null, "Created"),
              React.createElement("th", null, "Updated"),
              React.createElement("th", null, "Actions")
            )
          ),
          React.createElement("tbody", null,
            manualRelationships.map((relationship) => React.createElement("tr", { key: relationship.id },
              React.createElement("td", null, renderRelationshipItemSelect(
                relationshipItems,
                relationship.sourceKey,
                (value) => onUpdateRelationshipField(relationship.id, "sourceKey", value)
              )),
              React.createElement("td", null, renderRelationshipItemSelect(
                relationshipItems,
                relationship.targetKey,
                (value) => onUpdateRelationshipField(relationship.id, "targetKey", value)
              )),
              React.createElement("td", null, renderAdminTableInput(
                relationship.notes || "",
                (value) => onUpdateRelationshipField(relationship.id, "notes", value),
                "Notes"
              )),
              React.createElement("td", null, formatSavedEstimateDate(relationship.createdAt)),
              React.createElement("td", null, formatSavedEstimateDate(relationship.updatedAt)),
              React.createElement("td", null,
                React.createElement("div", { className: "admin-row-actions" },
                  React.createElement("button", {
                    type: "button",
                    className: "primary-button compact-action-button",
                    onClick: () => onSaveRelationshipRow(relationship.id)
                  }, "Save Row"),
                  React.createElement("button", {
                    type: "button",
                    className: "danger-button compact-action-button",
                    onClick: () => onDeleteRelationship(relationship.id)
                  }, "Remove")
                )
              )
            ))
          )
        )
      )
  );
}

function renderAdminRelationshipAddForm(
  relationshipItems,
  manualRelationshipForm,
  manualRelationshipMessage,
  onRelationshipFormChange,
  onAddRelationship
) {
  return React.createElement("section", { className: "admin-relationship-add-panel" },
    React.createElement("div", null,
      React.createElement("p", { className: "eyebrow" }, "Direct Links"),
      React.createElement("h3", null, "Add Relationship Link")
    ),
    React.createElement("form", { className: "manual-relationship-form", onSubmit: onAddRelationship },
      React.createElement("label", { className: "field" },
        React.createElement("span", null, "From"),
        renderRelationshipItemSelect(
          relationshipItems,
          manualRelationshipForm.sourceKey,
          (value) => onRelationshipFormChange("sourceKey", value)
        )
      ),
      React.createElement("label", { className: "field" },
        React.createElement("span", null, "To"),
        renderRelationshipItemSelect(
          relationshipItems,
          manualRelationshipForm.targetKey,
          (value) => onRelationshipFormChange("targetKey", value)
        )
      ),
      React.createElement("label", { className: "field manual-relationship-notes-field" },
        React.createElement("span", null, "Notes"),
        React.createElement("input", {
          value: manualRelationshipForm.notes,
          placeholder: "Optional reason for this link",
          onChange: (event) => onRelationshipFormChange("notes", event.target.value)
        })
      ),
      React.createElement("button", {
        type: "submit",
        className: "primary-button"
      }, "Add Link")
    ),
    manualRelationshipMessage ? React.createElement("p", { className: "success-text" }, manualRelationshipMessage) : null
  );
}

function renderRelationshipItemSelect(relationshipItems, value, onChange) {
  return React.createElement("select", {
    value: value || "",
    onChange: (event) => onChange(event.target.value)
  },
    React.createElement("option", { value: "" }, "Choose estimate or actual"),
    relationshipItems.map((item) => React.createElement("option", { key: item.key, value: item.key },
      getRelationshipItemOptionLabel(item)
    ))
  );
}

function renderSavedEstimatesEditableTable(savedEstimates, onUpdateEstimateField, onSaveEstimateRow, onDeleteEstimate) {
  if (!savedEstimates.length) {
    return React.createElement("p", { className: "placeholder-copy" }, "No saved estimates match this level and financial year.");
  }

  return React.createElement("div", { className: "estimate-admin-edit-table-wrap" },
    React.createElement("table", { className: "estimate-admin-edit-table" },
      React.createElement("thead", null,
        React.createElement("tr", null,
          React.createElement("th", null, "FY"),
          React.createElement("th", null, "Change Name"),
          React.createElement("th", null, "Feature Name"),
          React.createElement("th", null, "Feature Reference"),
          React.createElement("th", null, "Feature Link"),
          React.createElement("th", null, "Feature Notes"),
          React.createElement("th", null, "Estimate Type"),
          React.createElement("th", null, "Created"),
          React.createElement("th", null, "Updated"),
          React.createElement("th", null, "Full Payload JSON"),
          React.createElement("th", null, "Actions")
        )
      ),
      React.createElement("tbody", null,
        savedEstimates.map((estimate) => {
          const payloadJsonValue = estimate.adminPayloadJson !== undefined
            ? estimate.adminPayloadJson
            : JSON.stringify(estimate.payload || {}, null, 2);
          return React.createElement("tr", { key: estimate.id },
            React.createElement("td", null, getSavedEstimateFinancialYear(estimate) || "FY not set"),
            React.createElement("td", null, renderAdminTableInput(estimate.changeName, (value) => onUpdateEstimateField(estimate.id, "changeName", value))),
            React.createElement("td", null, renderAdminTableInput(getSavedEstimateFeatureName(estimate), (value) => onUpdateEstimateField(estimate.id, "featureName", value))),
            React.createElement("td", null, renderAdminTableInput(getSavedEstimateFeatureReference(estimate), (value) => onUpdateEstimateField(estimate.id, "featureReference", value))),
            React.createElement("td", null, renderAdminTableInput(getSavedEstimateFeatureLink(estimate), (value) => onUpdateEstimateField(estimate.id, "featureLink", value))),
            React.createElement("td", null, renderAdminTableTextarea(getSavedEstimateFeatureNotes(estimate), (value) => onUpdateEstimateField(estimate.id, "featureNotes", value), "Short notes")),
            React.createElement("td", null, getSavedEstimateAreas(estimate).map(getEstimateAreaLabel).join(", ") || "-"),
            React.createElement("td", null, formatSavedEstimateDate(estimate.createdAt)),
            React.createElement("td", null, formatSavedEstimateDate(estimate.updatedAt)),
            React.createElement("td", null,
              renderAdminTableTextarea(payloadJsonValue, (value) => onUpdateEstimateField(estimate.id, "payloadJson", value), "Edit full payload JSON", "admin-json-textarea"),
              estimate.adminPayloadJsonError ? React.createElement("p", { className: "error-text admin-cell-error" }, estimate.adminPayloadJsonError) : null
            ),
            React.createElement("td", null,
              React.createElement("div", { className: "admin-row-actions" },
                React.createElement("button", {
                  type: "button",
                  className: "primary-button compact-action-button",
                  onClick: () => onSaveEstimateRow(estimate.id)
                }, "Save Row"),
                React.createElement("button", {
                  type: "button",
                  className: "danger-button compact-action-button",
                  onClick: () => onDeleteEstimate(estimate.id)
                }, "Delete Row")
              )
            )
          );
        })
      )
    )
  );
}

function renderActualsEditableTable(actualsRecords, onUpdateActualField, onSaveActualRow, onDeleteActual) {
  if (!actualsRecords.length) {
    return React.createElement("p", { className: "placeholder-copy" }, "No actuals have been saved yet.");
  }

  return React.createElement("div", { className: "estimate-admin-edit-table-wrap" },
    React.createElement("table", { className: "estimate-admin-edit-table" },
      React.createElement("thead", null,
        React.createElement("tr", null,
          React.createElement("th", null, "Feature Name"),
          React.createElement("th", null, "Feature Reference"),
          React.createElement("th", null, "Feature Link"),
          React.createElement("th", null, "Change Name"),
          React.createElement("th", null, "Technology"),
          React.createElement("th", null, "Number Of Sprints"),
          React.createElement("th", null, "Number Of Person Days"),
          React.createElement("th", null, "Duration"),
          React.createElement("th", null, "Actual Release"),
          React.createElement("th", null, "Linked Estimate ID"),
          React.createElement("th", null, "Comments"),
          React.createElement("th", null, "Actions")
        )
      ),
      React.createElement("tbody", null,
        actualsRecords.map((record) => React.createElement("tr", { key: record.id },
          React.createElement("td", null, renderAdminTableInput(getActualRecordFeatureName(record), (value) => onUpdateActualField(record.id, "featureName", value))),
          React.createElement("td", null, renderAdminTableInput(getActualRecordFeatureReference(record), (value) => onUpdateActualField(record.id, "featureReference", value))),
          React.createElement("td", null, renderAdminTableInput(getActualRecordFeatureLink(record), (value) => onUpdateActualField(record.id, "featureLink", value))),
          React.createElement("td", null, renderAdminTableInput(getActualRecordChangeName(record), (value) => onUpdateActualField(record.id, "changeName", value))),
          React.createElement("td", null,
            React.createElement("select", {
              value: getActualRecordTechnology(record),
              onChange: (event) => onUpdateActualField(record.id, "technologyChannel", event.target.value)
            },
              actualTechnologyChannelOptions.map((option) => React.createElement("option", { key: option, value: option }, option))
            )
          ),
          React.createElement("td", null, renderAdminTableInput(getActualRecordSprints(record), (value) => onUpdateActualField(record.id, "numberOfSprints", value))),
          React.createElement("td", null, renderAdminTableInput(record.numberOfPersonDays || "", (value) => onUpdateActualField(record.id, "numberOfPersonDays", value))),
          React.createElement("td", null, renderAdminTableInput(record.duration || "", (value) => onUpdateActualField(record.id, "duration", value))),
          React.createElement("td", null, renderAdminTableInput(record.actualRelease || "", (value) => onUpdateActualField(record.id, "actualRelease", value))),
          React.createElement("td", null, renderAdminTableInput(record.linkedEstimateId || "", (value) => onUpdateActualField(record.id, "linkedEstimateId", value))),
          React.createElement("td", null, renderAdminTableTextarea(record.comments || "", (value) => onUpdateActualField(record.id, "comments", value), "Comments")),
          React.createElement("td", null,
            React.createElement("div", { className: "admin-row-actions" },
              React.createElement("button", {
                type: "button",
                className: "primary-button compact-action-button",
                onClick: () => onSaveActualRow(record.id)
              }, "Save Row"),
              React.createElement("button", {
                type: "button",
                className: "danger-button compact-action-button",
                onClick: () => onDeleteActual(record.id)
              }, "Delete Row")
            )
          )
        ))
      )
    )
  );
}

function renderAdminTableInput(value, onChange, placeholder = "") {
  return React.createElement("input", {
    value: value || "",
    placeholder,
    onChange: (event) => onChange(event.target.value)
  });
}

function renderAdminTableTextarea(value, onChange, placeholder = "", extraClassName = "") {
  return React.createElement("textarea", {
    className: extraClassName,
    value: value || "",
    placeholder,
    onChange: (event) => onChange(event.target.value)
  });
}

function renderEstimateAdminDataView(savedEstimates, actualsRecords = []) {
  return React.createElement(React.Fragment, null,
    renderEstimateAdminSummaryGrid(savedEstimates),
    renderEstimateAdminRelationshipSummary(savedEstimates, actualsRecords),
    React.createElement("div", { className: "estimate-admin-data-list" },
      estimateLevelOptions.map((estimateLevel) => {
        const levelEstimates = savedEstimates.filter((estimate) => estimate.estimateLevel === estimateLevel);
        return React.createElement("section", { className: "estimate-admin-data-section", key: estimateLevel },
          React.createElement("h3", null, estimateLevel),
          React.createElement("div", { className: "estimate-admin-mini-grid" },
            ["service", "native", "react"].map((estimateType) => {
              const count = levelEstimates.filter((estimate) => estimateHasAreaEstimate(estimate, estimateType)).length;
              return React.createElement("div", { className: "estimate-admin-mini-card", key: estimateType },
                React.createElement("span", null, getEstimateAreaLabel(estimateType)),
                React.createElement("strong", null, count)
              );
            })
          )
        );
      })
    )
  );
}

function renderEstimateAdminSummaryGrid(savedEstimates) {
  const totalAreas = savedEstimates.reduce((count, estimate) => (
    count + getSavedEstimateAreas(estimate).length
  ), 0);

  return React.createElement("div", { className: "estimate-admin-summary-grid" },
    React.createElement("article", { className: "estimate-admin-summary-card" },
      React.createElement("span", null, "Saved Estimates"),
      React.createElement("strong", null, savedEstimates.length)
    ),
    React.createElement("article", { className: "estimate-admin-summary-card" },
      React.createElement("span", null, "Estimate Areas"),
      React.createElement("strong", null, totalAreas)
    ),
    React.createElement("article", { className: "estimate-admin-summary-card" },
      React.createElement("span", null, "Features"),
      React.createElement("strong", null, groupSavedEstimatesByFeature(savedEstimates).length)
    )
  );
}

function renderEstimateAdminFeatureView(savedEstimates, actualsRecords = [], onOpenEstimate, onDeleteEstimate) {
  const featureGroups = groupSavedEstimatesByFeature(savedEstimates);

  return React.createElement("div", { className: "estimate-admin-feature-list" },
    featureGroups.map((featureGroup) => React.createElement("section", { className: "estimate-admin-feature-card", key: featureGroup.featureName },
      React.createElement("div", { className: "estimate-admin-feature-heading" },
        React.createElement("div", null,
          React.createElement("h3", null, featureGroup.featureName),
          React.createElement("p", null, `${featureGroup.estimates.length} saved estimate${featureGroup.estimates.length === 1 ? "" : "s"}`)
        ),
        React.createElement("span", null, formatSavedEstimateDate(featureGroup.latestDate))
      ),
      React.createElement("div", { className: "saved-estimates-list" },
        featureGroup.estimates.map((estimate) => renderSavedLevelZeroEstimateRow(
          estimate,
          false,
          onOpenEstimate,
          onDeleteEstimate,
          getSavedEstimateOpenArea(estimate)
        ))
      ),
      renderFeatureRelationshipMiniPanel(featureGroup, savedEstimates, actualsRecords)
    ))
  );
}

function renderEstimateAdminRelationshipSummary(savedEstimates, actualsRecords) {
  const featureGroups = groupSavedEstimatesByFeature(savedEstimates);
  const featuresWithDirectChains = featureGroups.filter((featureGroup) => (
    getFeatureRelationshipTechnologyGroups(featureGroup.featureName, savedEstimates, actualsRecords)
      .some((technologyGroup) => technologyGroup.stages.length >= 2)
  )).length;
  const linkedActuals = actualsRecords.filter((record) => record.linkedEstimateId).length;

  return React.createElement("section", { className: "estimate-admin-relationship-summary relationship-card" },
    React.createElement("div", { className: "section-heading-row" },
      React.createElement("div", null,
        React.createElement("p", { className: "eyebrow" }, "Relationship Coverage"),
        React.createElement("h2", null, "Estimate Progression Links"),
        React.createElement("p", { className: "section-helper-text" },
          "Direct chains group Level 0, Level 1, Level 2, and actuals by feature and technology."
        )
      )
    ),
    React.createElement("div", { className: "estimate-admin-summary-grid" },
      React.createElement("article", { className: "estimate-admin-summary-card" },
        React.createElement("span", null, "Features With Direct Chains"),
        React.createElement("strong", null, featuresWithDirectChains)
      ),
      React.createElement("article", { className: "estimate-admin-summary-card" },
        React.createElement("span", null, "Linked Actuals"),
        React.createElement("strong", null, linkedActuals)
      ),
      React.createElement("article", { className: "estimate-admin-summary-card" },
        React.createElement("span", null, "Actuals Available"),
        React.createElement("strong", null, actualsRecords.length)
      )
    )
  );
}

function renderFeatureRelationshipMiniPanel(featureGroup, savedEstimates, actualsRecords) {
  const technologyGroups = getFeatureRelationshipTechnologyGroups(featureGroup.featureName, savedEstimates, actualsRecords);

  return React.createElement("div", { className: "feature-relationship-mini-panel" },
    React.createElement("h4", null, "Direct Relationship Chains"),
    technologyGroups.length
      ? technologyGroups.map((technologyGroup) => React.createElement("div", { className: "feature-relationship-chain", key: technologyGroup.technology },
        React.createElement("span", null, technologyGroup.technology),
        React.createElement("strong", null, technologyGroup.stages.join(" -> "))
      ))
      : React.createElement("p", null, "No direct progression chain yet.")
  );
}

function getFeatureRelationshipTechnologyGroups(featureName, savedEstimates, actualsRecords) {
  const normalizedFeature = normalizeRelationshipValue(featureName);
  const estimates = flattenRelationshipEstimateItems(savedEstimates)
    .filter((item) => normalizeRelationshipValue(item.featureName) === normalizedFeature);
  const actuals = actualsRecords
    .map(buildActualRelationshipItem)
    .filter((item) => item && normalizeRelationshipValue(item.featureName) === normalizedFeature);
  const groupsByType = new Map();

  [...estimates, ...actuals].forEach((item) => {
    const type = normalizeEstimateType(item.estimateType);
    if (!type) {
      return;
    }

    const existing = groupsByType.get(type) || {
      technology: getEstimateAreaLabel(type),
      stages: []
    };
    if (!existing.stages.includes(item.stage)) {
      existing.stages.push(item.stage);
    }
    groupsByType.set(type, existing);
  });

  const stageOrder = ["Level 0", "Level 1", "Level 2", "Actuals"];
  return Array.from(groupsByType.values())
    .map((group) => ({
      ...group,
      stages: group.stages.sort((left, right) => stageOrder.indexOf(left) - stageOrder.indexOf(right))
    }))
    .sort((left, right) => left.technology.localeCompare(right.technology));
}

function buildLevelZeroEstimatePayload(
  formData,
  nativeFormData,
  reactFormData,
  serviceEstimate,
  nativeEstimate,
  reactEstimate,
  selectedChangeTypes,
  estimateGovernance
) {
  const featureName = (formData?.featureName || "").trim();
  const featureReference = (formData?.featureReference || "").trim();
  const featureLink = (formData?.featureLink || "").trim();
  const featureNotes = (formData?.featureNotes || "").trim();
  return {
    estimateLevel: "Level 0",
    featureName,
    featureReference,
    featureLink,
    featureNotes,
    savedAt: new Date().toISOString(),
    governance: estimateGovernance,
    selectedChangeTypes,
    combinedEffort: combineTechnologyEffort([
      selectedChangeTypes["Service Changes"] && { result: serviceEstimate },
      selectedChangeTypes["React Change"] && { result: reactEstimate },
      selectedChangeTypes["Native Change"] && { result: nativeEstimate }
    ].filter(Boolean)),
    service: {
      formData,
      estimate: selectedChangeTypes["Service Changes"] && serviceEstimate?.estimateLevel === "Level 0" ? serviceEstimate : null
    },
    native: {
      formData: nativeFormData,
      estimate: selectedChangeTypes["Native Change"] && nativeEstimate?.estimateLevel === "Level 0" ? nativeEstimate : null
    },
    react: {
      formData: reactFormData,
      estimate: selectedChangeTypes["React Change"] && reactEstimate?.estimateLevel === "Level 0" ? reactEstimate : null
    }
  };
}

function buildDetailedEstimatePayload(
  estimateLevel,
  formData,
  nativeFormData,
  reactFormData,
  serviceEstimate,
  nativeEstimate,
  reactEstimate,
  detailedPanelCompletion,
  serviceWorkBreakdownItems,
  workBreakdownItemsByArea,
  raiddItems,
  raiddItemsByArea,
  genAiUsageItems,
  genAiUsageItemsByArea,
  readinessCriteria,
  readinessCriteriaByArea,
  estimateGovernance
) {
  const featureName = (formData?.featureName || "").trim();
  const featureReference = (formData?.featureReference || "").trim();
  const featureLink = (formData?.featureLink || "").trim();
  const featureNotes = (formData?.featureNotes || "").trim();
  return {
    estimateLevel,
    featureName,
    featureReference,
    featureLink,
    featureNotes,
    savedAt: new Date().toISOString(),
    governance: estimateGovernance,
    selectedChangeTypes: {
      "Service Changes": Boolean(serviceEstimate),
      "Native Change": Boolean(nativeEstimate),
      "React Change": Boolean(reactEstimate)
    },
    service: {
      formData,
      estimate: serviceEstimate,
      panelCompletion: detailedPanelCompletion.service,
      workBreakdownItems: serviceWorkBreakdownItems,
      raiddItems,
      genAiUsageItems,
      readinessCriteria
    },
    react: {
      formData: reactFormData,
      estimate: reactEstimate,
      panelCompletion: detailedPanelCompletion.react,
      workBreakdownItems: workBreakdownItemsByArea.react,
      raiddItems: raiddItemsByArea.react,
      genAiUsageItems: genAiUsageItemsByArea.react,
      readinessCriteria: readinessCriteriaByArea.react
    },
    native: {
      formData: nativeFormData,
      estimate: nativeEstimate,
      panelCompletion: detailedPanelCompletion.native,
      workBreakdownItems: workBreakdownItemsByArea.native,
      raiddItems: raiddItemsByArea.native,
      genAiUsageItems: genAiUsageItemsByArea.native,
      readinessCriteria: readinessCriteriaByArea.native
    }
  };
}

function getEstimatePayloadSignature(payload) {
  if (!payload) {
    return "";
  }

  return stableStringify(removeVolatileEstimateFields(payload));
}

function removeVolatileEstimateFields(value) {
  if (Array.isArray(value)) {
    return value.map(removeVolatileEstimateFields);
  }

  if (value && typeof value === "object") {
    if (Object.prototype.hasOwnProperty.call(value, "estimate") && !value.estimate) {
      return { estimate: null };
    }

    return Object.keys(value)
      .filter((key) => !["savedAt"].includes(key))
      .sort()
      .reduce((output, key) => ({
        ...output,
        [key]: removeVolatileEstimateFields(value[key])
      }), {});
  }

  return value;
}

function stableStringify(value) {
  return JSON.stringify(value);
}

function getLocalLevelZeroEstimates() {
  try {
    return JSON.parse(window.localStorage.getItem(levelZeroLocalStorageKey) || "[]")
      .map((estimate) => ({ ...estimate, storageSource: "local" }));
  } catch {
    return [];
  }
}

function saveLevelZeroEstimateLocally(changeName, payload) {
  const now = new Date().toISOString();
  const savedEstimate = {
    id: `local-${Date.now()}`,
    changeName,
    featureName: payload?.featureName || "",
    featureReference: payload?.featureReference || "",
    featureLink: payload?.featureLink || "",
    featureNotes: payload?.featureNotes || "",
    estimateLevel: "Level 0",
    createdAt: now,
    updatedAt: now,
    payload,
    storageSource: "local"
  };
  const estimates = [savedEstimate, ...getLocalLevelZeroEstimates().filter((estimate) => estimate.id !== savedEstimate.id)];
  window.localStorage.setItem(levelZeroLocalStorageKey, JSON.stringify(estimates));
  return savedEstimate;
}

function updateLevelZeroEstimateLocally(savedEstimateId, changeName, payload) {
  const estimates = getLocalLevelZeroEstimates();
  const existingEstimate = estimates.find((estimate) => estimate.id === savedEstimateId);
  const now = new Date().toISOString();
  const updatedEstimate = {
    ...(existingEstimate || {
      id: savedEstimateId || `local-${Date.now()}`,
      createdAt: now,
      storageSource: "local"
    }),
    changeName,
    featureName: payload?.featureName || "",
    featureReference: payload?.featureReference || "",
    featureLink: payload?.featureLink || "",
    featureNotes: payload?.featureNotes || "",
    estimateLevel: "Level 0",
    updatedAt: now,
    payload,
    storageSource: "local"
  };
  const nextEstimates = [updatedEstimate, ...estimates.filter((estimate) => estimate.id !== updatedEstimate.id)];
  window.localStorage.setItem(levelZeroLocalStorageKey, JSON.stringify(nextEstimates));
  return updatedEstimate;
}

function deleteLocalLevelZeroEstimate(savedEstimateId) {
  const estimates = getLocalLevelZeroEstimates().filter((estimate) => estimate.id !== savedEstimateId);
  window.localStorage.setItem(levelZeroLocalStorageKey, JSON.stringify(estimates));
}

function mergeLevelZeroSavedEstimates(localEstimates, serverEstimates) {
  const estimatesByKey = new Map();

  [...localEstimates, ...serverEstimates].forEach((estimate) => {
    const payloadSavedAt = estimate.payload?.savedAt || estimate.updatedAt || estimate.createdAt || "";
    const key = `${estimate.changeName}-${payloadSavedAt}`;
    estimatesByKey.set(key, estimate);
  });

  return Array.from(estimatesByKey.values()).sort((left, right) => (
    new Date(right.updatedAt || right.createdAt || right.payload?.savedAt || 0) -
    new Date(left.updatedAt || left.createdAt || left.payload?.savedAt || 0)
  ));
}

function combineSavedEstimates(localEstimates, serverEstimates) {
  const estimatesByKey = new Map();

  [...serverEstimates, ...localEstimates].forEach((estimate) => {
    const key = estimate.id || `${estimate.changeName}-${estimate.estimateLevel}-${estimate.payload?.savedAt || estimate.updatedAt || estimate.createdAt || ""}`;
    estimatesByKey.set(key, estimate);
  });

  return Array.from(estimatesByKey.values()).sort(compareSavedEstimateDates);
}

function formatSavedEstimateDate(value) {
  if (!value) {
    return "Unknown";
  }

  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getSavedEstimateSummary(payload = {}) {
  const savedAreas = [
    payload.service?.estimate ? "Service" : null,
    payload.native?.estimate ? "Native" : null,
    payload.react?.estimate ? "React" : null
  ].filter(Boolean);

  if (!savedAreas.length) {
    return "No calculated estimate areas saved.";
  }

  return `Saved estimate areas: ${savedAreas.join(", ")}`;
}

function filterSavedEstimates(savedEstimates, searchTerm, selectedEstimateType = "") {
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();
  const typeFilteredEstimates = selectedEstimateType
    ? savedEstimates.filter((estimate) => estimateHasAreaEstimate(estimate, selectedEstimateType))
    : savedEstimates;

  if (!normalizedSearchTerm) {
    return typeFilteredEstimates;
  }

  return typeFilteredEstimates.filter((estimate) => getSavedEstimateSearchText(estimate, selectedEstimateType)
    .includes(normalizedSearchTerm));
}

function getSavedEstimateSearchText(estimate, selectedEstimateType = "") {
  const areaEstimate = selectedEstimateType ? estimate.payload?.[selectedEstimateType]?.estimate : null;
  const estimateAreas = getSavedEstimateAreas(estimate).map(getEstimateAreaLabel).join(" ");

  return [
    estimate.changeName,
    getSavedEstimateFeatureName(estimate),
    estimate.estimateLevel,
    estimate.storageSource,
    estimateAreas,
    selectedEstimateType ? getEstimateAreaLabel(selectedEstimateType) : "",
    estimate.updatedAt,
    estimate.createdAt,
    formatSavedEstimateDate(estimate.updatedAt || estimate.createdAt),
    getSavedEstimateSummary(estimate.payload),
    areaEstimate?.totalPersonDays !== undefined ? formatPersonDays(areaEstimate.totalPersonDays) : ""
  ].join(" ").toLowerCase();
}

function estimateHasAreaEstimate(estimate, estimateType) {
  return Boolean(estimate?.payload?.[estimateType]?.estimate);
}

function getSavedEstimateAreas(estimate) {
  return ["service", "native", "react"].filter((estimateType) => estimateHasAreaEstimate(estimate, estimateType));
}

function getSavedEstimateOpenArea(estimate, selectedEstimateType = "") {
  const estimateAreas = ["service", "native", "react"];

  if (estimateAreas.includes(selectedEstimateType) && estimateHasAreaEstimate(estimate, selectedEstimateType)) {
    return selectedEstimateType;
  }

  const explicitEstimateType = String(estimate?.estimateType || "").toLowerCase();
  if (estimateAreas.includes(explicitEstimateType)) {
    return explicitEstimateType;
  }

  return estimateAreas.find((estimateArea) => estimateHasAreaEstimate(estimate, estimateArea)) || "service";
}

function groupSavedEstimatesByFeature(savedEstimates) {
  const featureGroupsByName = new Map();

  savedEstimates.forEach((estimate) => {
    const featureName = getSavedEstimateFeatureName(estimate) || "Unassigned Feature";
    const existingGroup = featureGroupsByName.get(featureName) || {
      featureName,
      estimates: [],
      latestDate: estimate.updatedAt || estimate.createdAt || estimate.payload?.savedAt || ""
    };
    existingGroup.estimates.push(estimate);
    const latestTimestamp = Math.max(
      getSavedEstimateTimestamp({ updatedAt: existingGroup.latestDate }),
      getSavedEstimateTimestamp(estimate)
    );
    existingGroup.latestDate = new Date(latestTimestamp).toISOString();
    featureGroupsByName.set(featureName, existingGroup);
  });

  return Array.from(featureGroupsByName.values())
    .map((featureGroup) => ({
      ...featureGroup,
      estimates: featureGroup.estimates.sort(compareSavedEstimateDates)
    }))
    .sort((left, right) => new Date(right.latestDate) - new Date(left.latestDate));
}

function getSavedEstimateFeatureName(estimate) {
  const payload = estimate?.payload || {};
  const rawFeatureName = String(
    estimate?.featureName ||
    payload.featureName ||
    payload.service?.formData?.featureName ||
    inferFeatureNameFromChangeName(estimate?.changeName) ||
    ""
  ).trim();
  return inferFeatureNameFromChangeName(rawFeatureName);
}

function getSavedEstimateFeatureReference(estimate) {
  const payload = estimate?.payload || {};
  return String(
    estimate?.featureReference ||
    payload.featureReference ||
    payload.service?.formData?.featureReference ||
    ""
  ).trim();
}

function getSavedEstimateFeatureLink(estimate) {
  const payload = estimate?.payload || {};
  return String(
    estimate?.featureLink ||
    payload.featureLink ||
    payload.service?.formData?.featureLink ||
    ""
  ).trim();
}

function getSavedEstimateFeatureNotes(estimate) {
  const payload = estimate?.payload || {};
  return String(
    estimate?.featureNotes ||
    payload.featureNotes ||
    payload.service?.formData?.featureNotes ||
    ""
  ).trim();
}

function extractFeatureNames(savedEstimates = []) {
  return mergeFeatureNames(savedEstimates.map(getSavedEstimateFeatureName), []);
}

function mergeFeatureNames(existingNames = [], newNames = []) {
  const featureNamesByKey = new Map();
  [...existingNames, ...newNames]
    .map((featureName) => String(featureName || "").trim())
    .filter(Boolean)
    .forEach((featureName) => {
      featureNamesByKey.set(featureName.toLowerCase(), featureName);
    });

  return Array.from(featureNamesByKey.values()).sort((left, right) => left.localeCompare(right));
}

function inferFeatureNameFromChangeName(changeName = "") {
  const normalizedName = String(changeName || "")
    .trim()
    .replace(/\s+/g, " ");
  if (!normalizedName) {
    return "";
  }

  const explicitFeatureMappings = {
    "baw danube": "BAW",
    "baw decomm": "BAW",
    "baw remediation native": "BAW",
    "baw remediation": "BAW",
    "close accounts cdd2": "Close Savings Accounts",
    "close accounts react": "Close Savings Accounts",
    "close accounts": "Close Savings Accounts",
    "close savings native": "Close Savings Accounts",
    "close savings": "Close Savings Accounts",
    "cass service": "CASS",
    "cass native": "CASS",
    "cass react": "CASS",
    "cass app": "CASS",
    "cass": "CASS",
    "vm and afm facts react": "VM FACTS",
    "vm + afm facts": "VM FACTS",
    "vm + afm": "VM FACTS",
    "vm support needs facts": "VM FACTS",
    "vm facts": "VM FACTS",
    "osa secure msg": "OSA Secure Message",
    "push notification preference secure msg native": "Push Preference Centre",
    "push preference centre": "Push Preference Centre",
    "mobile auth in samm core solution": "Mobile Auth In SAMM",
    "mobile auth in samm defect": "Mobile Auth In SAMM",
    "mobile auth (core)": "Mobile Auth In SAMM",
    "dpm-2118 mobile authentication in samm": "Mobile Auth In SAMM",
    "selfie renewal pb input": "Selfie Renewal",
    "selfie renewal phase 2": "Selfie Renewal",
    "selfie renewal p2": "Selfie Renewal",
    "moneyhub p1": "Moneyhub Phase 1",
    "dpm-2133 migrate snowdrop to moneyhub": "Moneyhub Phase 1",
    "eidv services": "eIDV",
    "eidv cloud services": "eIDV",
    "digital inbox": "Digital Inbox",
    "loans native": "Loans",
    "dpm-1777 cc view pin and card details": "CC View PIN And Card Details",
    "dpm-1777": "CC View PIN And Card Details",
    "mortgage native": "Mortgage Nativisation",
    "mortgage": "Mortgage Nativisation",
    "sms otp core si": "SMS OTP",
    "sms otp authentication": "SMS OTP",
    "sms otp opt 1": "SMS OTP",
    "sms otp option 1": "SMS OTP",
    "sms otp opt 2": "SMS OTP",
    "sms otp option 2": "SMS OTP"
  };
  const mappedFeatureName = explicitFeatureMappings[normalizedName.toLowerCase()];
  if (mappedFeatureName) {
    return mappedFeatureName;
  }

  if (normalizedName.toLowerCase().startsWith("cdmp ts4")) {
    return "CDMP TS4";
  }

  return normalizedName
    .replace(/\s+(Digital\s+)?(Service|Services|Service Change|Native|React)$/i, "")
    .replace(/\s+(CDD2|App)$/i, "")
    .replace(/\s+Core Solution$/i, "")
    .replace(/\s+Defect$/i, "")
    .trim() || normalizedName;
}

function getEstimateAreaLabel(estimateType) {
  if (estimateType === "service") {
    return "Service";
  }

  if (estimateType === "native") {
    return "Native";
  }

  return "React";
}

function getSavedEstimateTimestamp(estimate) {
  return new Date(estimate?.updatedAt || estimate?.createdAt || estimate?.payload?.savedAt || 0).getTime();
}

function compareSavedEstimateDates(left, right) {
  return getSavedEstimateTimestamp(right) - getSavedEstimateTimestamp(left);
}

function getDetailedPrintAreaData(
  activeArea,
  serviceEstimate,
  nativeEstimate,
  reactEstimate,
  serviceEstimateConfig,
  nativeEstimateConfig,
  reactEstimateConfig,
  serviceWorkBreakdownItems,
  nativeWorkBreakdownItems,
  reactWorkBreakdownItems,
  serviceRaiddItems,
  nativeRaiddItems,
  reactRaiddItems,
  serviceGenAiUsageItems,
  nativeGenAiUsageItems,
  reactGenAiUsageItems,
  serviceReadinessCriteria,
  nativeReadinessCriteria,
  reactReadinessCriteria,
  selectedEstimateLevel
) {
  const areas = [
    {
      key: "service",
      title: "Digital Service Change",
      estimate: serviceEstimate,
      config: serviceEstimateConfig,
      workBreakdownItems: serviceWorkBreakdownItems,
      raiddItems: serviceRaiddItems,
      genAiUsageItems: serviceGenAiUsageItems,
      readinessCriteria: serviceReadinessCriteria
    },
    {
      key: "native",
      title: "Digital Native Change",
      estimate: nativeEstimate,
      config: nativeEstimateConfig,
      workBreakdownItems: nativeWorkBreakdownItems,
      raiddItems: nativeRaiddItems,
      genAiUsageItems: nativeGenAiUsageItems,
      readinessCriteria: nativeReadinessCriteria
    },
    {
      key: "react",
      title: "Digital React Change",
      estimate: reactEstimate,
      config: reactEstimateConfig,
      workBreakdownItems: reactWorkBreakdownItems,
      raiddItems: reactRaiddItems,
      genAiUsageItems: reactGenAiUsageItems,
      readinessCriteria: reactReadinessCriteria
    }
  ];
  const printableAreas = areas.filter((area) => (
    area.estimate?.estimateLevel === selectedEstimateLevel && area.config
  ));

  return printableAreas.find((area) => area.key === activeArea) || printableAreas[0] || null;
}

function renderPrintableLevelOneEstimate(
  formData,
  serviceEstimate,
  serviceEstimateConfig,
  workBreakdownItems,
  raiddItems,
  genAiUsageItems,
  readinessCriteria
) {
  const readinessStatus = getReadinessStatus(readinessCriteria);
  const usedGenAiItems = genAiUsageItems.filter((item) => item.isUsed);
  const dependencyItems = raiddItems.filter((item) => item.type === "Dependency");
  const totalWorkBreakdownEffort = workBreakdownItems.reduce((sum, item) => sum + getWorkBreakdownEffort(item.complexity), 0);

  return React.createElement("section", { className: "print-estimate" },
    React.createElement("div", { className: `print-status print-status-${readinessStatus.toLowerCase()}` }, readinessStatus),
    React.createElement("table", { className: "print-summary-table" },
      React.createElement("tbody", null,
        React.createElement("tr", null,
          printCell(`Estimate Level: ${serviceEstimate.estimateLevel} (+/-${getUpperRangePercent(serviceEstimateConfig)}% tolerance)`),
          printCell(`Estimate Completed by: ${formData.estimateCompletedBy}`),
          printCell(`Total Effort: ${formatPersonDays(serviceEstimate.totalPersonDays)} - Dev + Test`)
        ),
        React.createElement("tr", null,
          printCell(`Number of sprints: ${formatSprintNumber(serviceEstimate.sprintRangeMin)} - ${formatSprintNumber(serviceEstimate.sprintRangeMax)} sprints`),
          printCell(`Team Allocation: ${formData.teamAllocation}`),
          printCell(`${serviceEstimate.estimateLevel} Range: ${formatPersonDays(serviceEstimate.rangeMin)} - ${formatPersonDays(serviceEstimate.rangeMax)}`)
        ),
        React.createElement("tr", null,
          printCell(`Target Sprints: ${formData.targetSprints}`),
          printCell(`Release Target: ${formData.releaseTarget}`),
          printCell(`Number of Engineers: ${serviceEstimate.numberOfEngineers}`)
        )
      )
    ),
    printBand("Overview:"),
    printTextBlock(formData.overview),
    printBand("Scope:"),
    printTextBlock(formData.scope),
    React.createElement("table", { className: "print-table" },
      React.createElement("thead", null,
        React.createElement("tr", null,
          React.createElement("th", null, "Inputs Used"),
          React.createElement("th", null, "Status"),
          React.createElement("th", null, "Link")
        )
      ),
      React.createElement("tbody", null,
        readinessCriteria.map((item) => (
          React.createElement("tr", { key: item.key },
            React.createElement("td", null, item.label),
            React.createElement("td", null, `${item.status} / ${item.readinessState}`),
            React.createElement("td", null, item.documentLink || "-")
          )
        ))
      )
    ),
    printBand("How we achieve predicted efficiency and dependencies"),
    React.createElement("table", { className: "print-table print-two-column-table" },
      React.createElement("thead", null,
        React.createElement("tr", null,
          React.createElement("th", null, "Description"),
          React.createElement("th", null, "Detail")
        )
      ),
      React.createElement("tbody", null,
        usedGenAiItems.length > 0
          ? usedGenAiItems.map((item) => (
            React.createElement("tr", { key: item.id },
              React.createElement("td", null, item.activity),
              React.createElement("td", null, `${item.tool} / Efficiency Gain: ${item.efficiencyGain}`)
            )
          ))
          : React.createElement("tr", null,
            React.createElement("td", null, "Gen AI Usage"),
            React.createElement("td", null, "No Gen AI usage selected.")
          ),
        dependencyItems.length > 0
          ? dependencyItems.map((item) => (
            React.createElement("tr", { key: item.id },
              React.createElement("td", null, `Dependency ${item.number}`),
              React.createElement("td", null, `${item.description} / Owner: ${item.owner || "-"} / Impact Date: ${item.impactDate || "-"}`)
            )
          ))
          : React.createElement("tr", null,
            React.createElement("td", null, "Dependencies"),
            React.createElement("td", null, "No dependencies captured.")
          )
      )
    ),
    React.createElement("table", { className: "print-table print-phases-table" },
      React.createElement("thead", null,
        React.createElement("tr", null,
          React.createElement("th", null, "Phases"),
          React.createElement("th", null, "No. of days")
        ),
        React.createElement("tr", null,
          React.createElement("th", null, ""),
          React.createElement("th", null, "Service Estimate")
        )
      ),
      React.createElement("tbody", null,
        workBreakdownItems.length > 0
          ? workBreakdownItems.map((item, index) => (
            React.createElement("tr", { key: item.id },
              React.createElement("td", null, item.description || `Item ${index + 1}`),
              React.createElement("td", null, formatPersonDays(getWorkBreakdownEffort(item.complexity)))
            )
          ))
          : React.createElement("tr", null,
            React.createElement("td", null, "Work Breakdown"),
            React.createElement("td", null, "No work breakdown items captured.")
          ),
        React.createElement("tr", { className: "print-total-row" },
          React.createElement("td", null, "Work Breakdown Total"),
          React.createElement("td", null, formatPersonDays(totalWorkBreakdownEffort))
        ),
        React.createElement("tr", { className: "print-total-row" },
          React.createElement("td", null, "Calculated Service Total"),
          React.createElement("td", null, formatPersonDays(serviceEstimate.totalPersonDays))
        ),
        React.createElement("tr", { className: "print-total-row" },
          React.createElement("td", null, "Number of Sprints"),
          React.createElement("td", null, `${formatSprintNumber(serviceEstimate.sprintRangeMin)} - ${formatSprintNumber(serviceEstimate.sprintRangeMax)}`)
        )
      )
    )
  );
}

function printCell(value) {
  return React.createElement("td", null, value || "-");
}

function printBand(label) {
  return React.createElement("div", { className: "print-band" }, label);
}

function printTextBlock(value) {
  return React.createElement("div", { className: "print-text-block" }, value || "-");
}

function getReadinessStatus(readinessCriteria) {
  if (readinessCriteria.every((item) => item.readinessState === "Met")) {
    return "Green";
  }

  if (readinessCriteria.some((item) => item.readinessState === "Not Met")) {
    return "Red";
  }

  return "Amber";
}

function formatPrintApprovalDate(value) {
  if (!value) {
    return "Not Required";
  }

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function renderPrintEstimateControls(estimateGovernance = defaultEstimateGovernance) {
  const governance = {
    ...defaultEstimateGovernance,
    ...(estimateGovernance || {})
  };
  const approvalDate = governance.status === "Approved at Board"
    ? formatPrintApprovalDate(governance.approvalDate)
    : "Outstanding";

  return `
      <section class="estimate-controls-panel">
        <div class="estimate-controls-heading">
          <p>Estimate Controls</p>
          <h2>Governance</h2>
        </div>
        <div class="estimate-control-card">
          <strong>Current Status</strong>
          <span>${escapeHtml(governance.status || "Draft")}</span>
        </div>
        <div class="estimate-control-card">
          <strong>Board Approval Date</strong>
          <span>${escapeHtml(approvalDate)}</span>
        </div>
      </section>
  `;
}

function getLevelZeroPrintDocumentHtml(
  formData,
  nativeFormData,
  reactFormData,
  serviceEstimate,
  nativeEstimate,
  reactEstimate,
  serviceEstimateConfig,
  nativeEstimateConfig,
  reactEstimateConfig,
  estimateGovernance = defaultEstimateGovernance
) {
  const generatedEstimates = [
    serviceEstimate ? { title: "Digital Service Change", estimate: serviceEstimate, config: serviceEstimateConfig, form: formData } : null,
    nativeEstimate ? { title: "Digital Native Change", estimate: nativeEstimate, config: nativeEstimateConfig, form: nativeFormData } : null,
    reactEstimate ? { title: "Digital React Change", estimate: reactEstimate, config: reactEstimateConfig, form: reactFormData } : null
  ].filter(Boolean);
  const combinedEffort = combineTechnologyEffort(generatedEstimates.map(item => ({ result: item.estimate })));
  const title = `Level 0 ${formData.changeName || "Estimate"}`;
  const generatedAt = new Date().toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(title)}</title>
    <style>
      @page { size: A4 portrait; margin: 12mm; }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        background: #f3f6f8;
        color: #13263a;
        font-family: "Aptos", "Segoe UI", Arial, Helvetica, sans-serif;
        font-size: 9.5pt;
        line-height: 1.42;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .report {
        max-width: 1080px;
        min-height: 100vh;
        margin: 0 auto;
        padding: 10mm;
        background: #ffffff;
      }
      .hero {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 7mm;
        align-items: center;
        margin-bottom: 5mm;
        padding: 5.5mm 6mm;
        border-radius: 2.5mm;
        background: linear-gradient(135deg, #10233a 0%, #183854 70%, #2f5876 100%);
        color: #ffffff;
        border-bottom: 1.6mm solid #cf6b35;
        box-shadow: 0 2mm 8mm rgba(16, 35, 58, 0.12);
      }
      .hero-kicker {
        margin: 0 0 1.5mm;
        color: #f2c6ab;
        font-size: 7.5pt;
        font-weight: 800;
        letter-spacing: 0.16em;
        text-transform: uppercase;
      }
      h1 {
        margin: 0;
        font-size: 22pt;
        line-height: 1.08;
        letter-spacing: -0.03em;
      }
      .hero-meta {
        margin: 2mm 0 0;
        color: #dcebf5;
        font-size: 8.5pt;
        font-weight: 650;
      }
      .badge {
        min-width: 30mm;
        padding: 2mm 3.5mm;
        border: 1px solid rgba(255,255,255,0.35);
        border-radius: 2mm;
        background: #cf6b35;
        color: #ffffff;
        font-size: 10pt;
        font-weight: 900;
        text-align: center;
        text-transform: uppercase;
        box-shadow: inset 0 -0.5mm rgba(0,0,0,0.12);
      }
      .summary-grid,
      .metric-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 2.5mm;
        margin-bottom: 4mm;
      }
      .estimate-controls-panel {
        display: grid;
        grid-template-columns: 1.15fr 1fr 1fr;
        gap: 2.5mm;
        align-items: stretch;
        margin-bottom: 4mm;
        padding: 3.5mm;
        border: 1px solid #c8d9e7;
        border-radius: 2mm;
        background: #eef6fb;
        page-break-inside: avoid;
      }
      .estimate-controls-heading {
        padding: 2.5mm;
        border-left: 1.2mm solid #cf6b35;
        background: #ffffff;
        border-radius: 1.8mm;
      }
      .estimate-controls-heading p {
        margin: 0 0 1mm;
        color: #cf6b35;
        font-size: 7.2pt;
        font-weight: 900;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
      .estimate-controls-heading h2 {
        margin: 0;
        color: #10233a;
        font-size: 13pt;
        letter-spacing: -0.02em;
      }
      .estimate-control-card {
        padding: 2.5mm;
        border: 1px solid #d8e0e7;
        border-radius: 1.8mm;
        background: #ffffff;
      }
      .estimate-control-card strong {
        display: block;
        margin-bottom: 1mm;
        color: #66768a;
        font-size: 7.2pt;
        font-weight: 850;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .estimate-control-card span {
        display: block;
        color: #13263a;
        font-size: 11pt;
        font-weight: 900;
      }
      .summary-card,
      .metric-card {
        padding: 3.5mm 2.5mm;
        border: 1px solid #d8e0e7;
        border-radius: 2mm;
        background: #fbfdff;
        text-align: left;
      }
      .metric-card {
        background: #eef6fb;
        border-color: #c8d9e7;
        text-align: center;
      }
      .metric-card.highlight {
        background: #10233a;
        color: #ffffff;
        border-color: #10233a;
      }
      .summary-card strong,
      .metric-card strong {
        display: block;
        margin-bottom: 1mm;
        color: #66768a;
        font-size: 7.3pt;
        font-weight: 850;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .metric-card.highlight strong {
        color: #ffffff;
      }
      .summary-card span,
      .metric-card span {
        display: block;
        color: #13263a;
        font-size: 11pt;
        font-weight: 900;
      }
      .metric-card.highlight span {
        color: #ffffff;
      }
      .section-card {
        margin-bottom: 4mm;
        padding: 3.5mm;
        border: 1px solid #d8e0e7;
        border-radius: 2mm;
        background: #ffffff;
        page-break-inside: avoid;
      }
      .section-heading {
        display: flex;
        justify-content: space-between;
        gap: 3mm;
        align-items: baseline;
        margin-bottom: 2mm;
        padding-bottom: 1.5mm;
        border-bottom: 0.4mm solid #cf6b35;
      }
      .section-heading h2 {
        margin: 0;
        color: #13263a;
        font-size: 12pt;
        letter-spacing: -0.01em;
      }
      .section-heading small {
        color: #66768a;
        font-size: 8pt;
        font-weight: 800;
      }
      .range-note {
        margin: 0 0 3mm;
        padding: 2mm 3mm;
        border-left: 1.2mm solid #cf6b35;
        background: #fff5ee;
        color: #75401f;
        font-size: 10pt;
        font-weight: 850;
        text-align: center;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        table-layout: auto;
        margin: 0 0 3mm;
      }
      th, td {
        border: 1px solid #d8e0e7;
        padding: 1.6mm 1.8mm;
        vertical-align: top;
        word-break: break-word;
      }
      th {
        background: #d9ecf6;
        color: #13263a;
        font-size: 8pt;
        font-weight: 800;
        text-align: left;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }
      tbody tr:nth-child(even) td {
        background: #f7fafc;
      }
      .totals td {
        background: #e3f0f8;
        font-weight: 900;
        text-align: center;
      }
      .muted {
        color: #66768a;
      }
      .footer-note {
        margin-top: 5mm;
        padding-top: 2mm;
        border-top: 1px solid #d8e0e7;
        color: #66768a;
        font-size: 7.5pt;
        text-align: center;
      }
      @media print {
        .report {
          max-width: none;
          padding: 0;
          box-shadow: none;
        }
        .section-card,
        .summary-card,
        .metric-card {
          break-inside: avoid;
        }
        tr {
          break-inside: avoid;
          break-after: auto;
        }
        thead {
          display: table-header-group;
        }
      }
    </style>
  </head>
  <body>
    <main class="report">
      <section class="hero">
        <div>
          <p class="hero-kicker">Level 0 Estimate Report</p>
          <h1>${escapeHtml(formData.changeName || "Level 0 Estimate")}</h1>
          <p class="hero-meta">Generated ${escapeHtml(generatedAt)} | Feature: ${escapeHtml(formData.featureName || "-")} | ${escapeHtml(generatedEstimates.map((item) => item.title).join(", ") || "Estimate")} | Early planning guidance</p>
        </div>
        <div class="badge">Level 0</div>
      </section>
      ${renderPrintEstimateControls(estimateGovernance)}
      <section class="summary-grid">
        <div class="summary-card"><strong>Change Name</strong><span>${escapeHtml(formData.changeName || "-")}</span></div>
        <div class="summary-card"><strong>Feature Name</strong><span>${escapeHtml(formData.featureName || "-")}</span></div>
        <div class="summary-card"><strong>Feature Reference</strong><span>${escapeHtml(formData.featureReference || "-")}</span></div>
        <div class="summary-card"><strong>FY</strong><span>${escapeHtml(formData.fy || "-")}</span></div>
        <div class="summary-card"><strong>Portfolio</strong><span>${escapeHtml(formData.portfolio || "-")}</span></div>
        <div class="summary-card"><strong>Prioritised</strong><span>${escapeHtml(formData.prioritised || "-")}</span></div>
        <div class="summary-card"><strong>Feature Link</strong><span>${renderPrintLink(formData.featureLink)}</span></div>
        <div class="summary-card"><strong>Feature Notes</strong><span>${escapeHtml(formData.featureNotes || "-")}</span></div>
        <div class="summary-card"><strong>Generated</strong><span>${escapeHtml(generatedAt)}</span></div>
        <div class="summary-card"><strong>Estimate Areas</strong><span>${escapeHtml(generatedEstimates.map((item) => item.title).join(", ") || "-")}</span></div>
      </section>
      ${combinedEffort ? `<section class="section-card"><h2>Technology effort breakdown</h2>
        <table><thead><tr><th>Technology</th><th>Effort</th><th>Range</th></tr></thead><tbody>
        ${generatedEstimates.map(item => `<tr><td>${escapeHtml(item.title)}</td><td>${formatPersonDays(item.estimate.totalPersonDays)}</td><td>${formatPersonDays(item.estimate.rangeMin)} – ${formatPersonDays(item.estimate.rangeMax)}</td></tr>`).join("")}
        <tr><th>Combined effort</th><th>${formatPersonDays(combinedEffort.totalPersonDays)}</th><th>${formatPersonDays(combinedEffort.rangeMin)} – ${formatPersonDays(combinedEffort.rangeMax)}</th></tr>
        </tbody></table><p>Combined effort and range sum the selected technologies. Effort is not elapsed delivery time. Shared activities should be counted once.</p></section>` : ""}
      ${generatedEstimates.map((item) => renderLevelZeroPrintEstimateSection(item.title, item.estimate, item.config, item.form)).join("")}
      <p class="footer-note">Generated by EstiMate. Level 0 estimates are directional and should be refined as scope clarity improves.</p>
    </main>
  </body>
</html>`;
}

function renderLevelZeroPrintEstimateSection(title, estimate, estimateConfig, formValues) {
  return `
    <section class="section-card">
      <div class="section-heading">
        <h2>${escapeHtml(title)}</h2>
        <small>${escapeHtml(estimate.estimateLevel)} calculation breakdown</small>
      </div>
      <section class="metric-grid">
        <div class="metric-card highlight"><strong>Level 0 Total</strong><span>${escapeHtml(formatPersonDays(estimate.totalPersonDays))}</span></div>
      </section>
      <div class="range-note">Level 0 Range = Total -${escapeHtml(String(getLowerRangePercent(estimateConfig)))}% / +${escapeHtml(String(getUpperRangePercent(estimateConfig)))}%</div>
      <section class="metric-grid">
        <div class="metric-card highlight"><strong>Level 0 Range</strong><span>${escapeHtml(formatPersonDays(estimate.rangeMin))} - ${escapeHtml(formatPersonDays(estimate.rangeMax))}</span></div>
      </section>
      <table>
        <thead>
          <tr><th>Input</th><th>Selection</th><th>Impact</th></tr>
        </thead>
        <tbody>
          ${estimate.factors.map((factor) => `
            <tr>
              <td>${escapeHtml(factor.label)}</td>
              <td>${escapeHtml(factor.selection)}</td>
              <td>${escapeHtml(factor.type === "multiplier" ? `x${factor.multiplier}` : formatSignedPersonDays(factor.adjustment))}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </section>
  `;
}

function getLevelOnePrintDocumentHtml(
  formData,
  serviceEstimate,
  serviceEstimateConfig,
  workBreakdownItems,
  raiddItems,
  genAiUsageItems,
  readinessCriteria,
  estimateAreaTitle = "Digital Service Change",
  estimateGovernance = defaultEstimateGovernance
) {
  const readinessStatus = getReadinessStatus(readinessCriteria);
  const readinessStatusClass = readinessStatus.toLowerCase();
  const usedGenAiItems = genAiUsageItems.filter((item) => item.isUsed);
  const totalWorkBreakdownEffort = workBreakdownItems.reduce((sum, item) => sum + getWorkBreakdownItemEffort(item), 0);
  const title = `${serviceEstimate.estimateLevel} ${formData.changeName || "Estimate"}`;
  const generatedAt = new Date().toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
  const durationValue = `${formatSprintNumber(serviceEstimate.totalPersonDays / serviceEstimate.numberOfEngineers)} Days`;
  const durationRangeValue = `${formatSprintNumber(serviceEstimate.sprintRangeMin)} - ${formatSprintNumber(serviceEstimate.sprintRangeMax)} Days`;
  const sprintValue = formatSprintNumber((serviceEstimate.totalPersonDays / serviceEstimate.numberOfEngineers) / 10);
  const sprintRangeValue = `${formatSprintNumber(serviceEstimate.sprintRangeMin / 10)} - ${formatSprintNumber(serviceEstimate.sprintRangeMax / 10)}`;
  const estimateRange = `${formatPersonDays(serviceEstimate.rangeMin)} - ${formatPersonDays(serviceEstimate.rangeMax)}`;
  const rangeTolerance = `-${getLowerRangePercent(serviceEstimateConfig)}% / +${getUpperRangePercent(serviceEstimateConfig)}%`;

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(title)}</title>
    <style>
      @page { size: A4 portrait; margin: 12mm; }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        background: #f3f6f8;
        color: #13263a;
        font-family: "Aptos", "Segoe UI", Arial, Helvetica, sans-serif;
        font-size: 9.5pt;
        line-height: 1.42;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .report {
        max-width: 1080px;
        min-height: 100vh;
        margin: 0 auto;
        padding: 10mm;
        background: #ffffff;
      }
      .hero {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 7mm;
        align-items: center;
        margin-bottom: 5mm;
        padding: 5.5mm 6mm;
        border-radius: 2.5mm;
        background: linear-gradient(135deg, #10233a 0%, #183854 70%, #2f5876 100%);
        color: #ffffff;
        border-bottom: 1.6mm solid #cf6b35;
        box-shadow: 0 2mm 8mm rgba(16, 35, 58, 0.12);
      }
      .hero-kicker {
        margin: 0 0 1.5mm;
        color: #f2c6ab;
        font-size: 7.5pt;
        font-weight: 800;
        letter-spacing: 0.16em;
        text-transform: uppercase;
      }
      h1 {
        margin: 0;
        font-size: 22pt;
        line-height: 1.08;
        letter-spacing: -0.03em;
      }
      .hero-meta {
        margin: 2mm 0 0;
        color: #dcebf5;
        font-size: 8.5pt;
        font-weight: 650;
      }
      .status-pill {
        min-width: 30mm;
        padding: 2mm 3.5mm;
        border: 1px solid rgba(255,255,255,0.35);
        border-radius: 2mm;
        color: #10233a;
        font-size: 10pt;
        font-weight: 900;
        text-align: center;
        text-transform: uppercase;
        box-shadow: inset 0 -0.5mm rgba(0,0,0,0.12);
      }
      .status-green { background: #7fc45a; }
      .status-amber { background: #f2be3e; }
      .status-red { background: #e67261; color: #ffffff; }
      .summary-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 2.5mm;
        margin-bottom: 4mm;
      }
      .estimate-controls-panel {
        display: grid;
        grid-template-columns: 1.15fr 1fr 1fr;
        gap: 2.5mm;
        align-items: stretch;
        margin-bottom: 4mm;
        padding: 3.5mm;
        border: 1px solid #c8d9e7;
        border-radius: 2mm;
        background: #eef6fb;
        page-break-inside: avoid;
      }
      .estimate-controls-heading {
        padding: 2.5mm;
        border-left: 1.2mm solid #cf6b35;
        background: #ffffff;
        border-radius: 1.8mm;
      }
      .estimate-controls-heading p {
        margin: 0 0 1mm;
        color: #cf6b35;
        font-size: 7.2pt;
        font-weight: 900;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
      .estimate-controls-heading h2 {
        margin: 0;
        color: #10233a;
        font-size: 13pt;
        letter-spacing: -0.02em;
      }
      .estimate-control-card {
        padding: 2.5mm;
        border: 1px solid #d8e0e7;
        border-radius: 1.8mm;
        background: #ffffff;
      }
      .estimate-control-card strong {
        display: block;
        margin-bottom: 1mm;
        color: #66768a;
        font-size: 7.2pt;
        font-weight: 850;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .estimate-control-card span {
        display: block;
        color: #13263a;
        font-size: 11pt;
        font-weight: 900;
      }
      .summary-card {
        min-height: 18mm;
        padding: 2.7mm;
        border: 1px solid #d8e0e7;
        border-radius: 2mm;
        background: #fbfdff;
      }
      .summary-card strong {
        display: block;
        margin-bottom: 1mm;
        color: #66768a;
        font-size: 7pt;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .summary-card span {
        display: block;
        color: #13263a;
        font-size: 10.5pt;
        font-weight: 850;
      }
      .metric-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 2.5mm;
        margin: 3mm 0 4mm;
      }
      .metric-card {
        padding: 3.5mm 2.5mm;
        border-radius: 2mm;
        background: #eef6fb;
        border: 1px solid #c8d9e7;
        text-align: center;
      }
      .metric-card.highlight {
        background: #10233a;
        color: #ffffff;
        border-color: #10233a;
      }
      .metric-card strong {
        display: block;
        margin-bottom: 1.2mm;
        color: inherit;
        font-size: 7.3pt;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .metric-card span {
        display: block;
        font-size: 12pt;
        font-weight: 900;
      }
      .range-note {
        margin: -1mm 0 3mm;
        padding: 2mm 3mm;
        border-left: 1.2mm solid #cf6b35;
        background: #fff5ee;
        color: #75401f;
        font-size: 10pt;
        font-weight: 850;
        text-align: center;
      }
      .narrative-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 3mm;
        margin-bottom: 4mm;
      }
      .narrative-card,
      .section-card {
        padding: 3.5mm;
        border: 1px solid #d8e0e7;
        border-radius: 2mm;
        background: #ffffff;
        page-break-inside: avoid;
      }
      .narrative-card h2,
      .section-card h2 {
        margin: 0 0 2.5mm;
        color: #13263a;
        font-size: 12pt;
        letter-spacing: -0.01em;
      }
      .narrative-card p {
        min-height: 22mm;
        margin: 0;
        color: #344b63;
        font-weight: 500;
        white-space: pre-wrap;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        table-layout: auto;
        margin: 0;
        overflow: hidden;
      }
      td, th {
        border: 1px solid #d8e0e7;
        padding: 1.6mm 1.8mm;
        vertical-align: top;
        word-break: break-word;
      }
      th {
        background: #d9ecf6;
        color: #13263a;
        font-size: 8pt;
        font-weight: 800;
        text-align: left;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }
      tbody tr:nth-child(even) td {
        background: #f7fafc;
      }
      .section-card {
        margin-bottom: 4mm;
      }
      .section-heading {
        display: flex;
        justify-content: space-between;
        gap: 3mm;
        align-items: baseline;
        margin-bottom: 2mm;
        padding-bottom: 1.5mm;
        border-bottom: 0.4mm solid #cf6b35;
      }
      .section-heading small {
        color: #66768a;
        font-size: 8pt;
        font-weight: 800;
      }
      .badge {
        display: inline-block;
        padding: 0.7mm 1.8mm;
        border-radius: 999px;
        background: #eef5fb;
        color: #10233a;
        font-size: 7.5pt;
        font-weight: 850;
      }
      .badge-green { background: #dff3d6; color: #315f16; }
      .badge-amber { background: #fff2c2; color: #7a5400; }
      .badge-red { background: #ffe0dd; color: #922b21; }
      .total-row td,
      .strong-row td {
        background: #e3f0f8 !important;
        font-weight: 900;
      }
      .numbered-heading::before {
        display: inline-block;
        min-width: 7mm;
        margin-right: 1.5mm;
        color: #cf6b35;
        font-weight: 900;
      }
      .section-one::before { content: "01"; }
      .section-two::before { content: "02"; }
      .section-three::before { content: "03"; }
      .section-four::before { content: "04"; }
      .section-five::before { content: "05"; }
      .muted {
        color: #66768a;
      }
      .footer-note {
        margin-top: 5mm;
        padding-top: 2mm;
        border-top: 1px solid #d8e0e7;
        color: #66768a;
        font-size: 7.5pt;
        text-align: center;
      }
      @media screen {
        body { padding: 0; }
      }
      @media print {
        .report {
          max-width: none;
          padding: 0;
          box-shadow: none;
        }
        .section-card,
        .narrative-card,
        .summary-card,
        .metric-card {
          break-inside: avoid;
        }
        table {
          break-inside: auto;
        }
        tr {
          break-inside: avoid;
          break-after: auto;
        }
        thead {
          display: table-header-group;
        }
      }
    </style>
  </head>
  <body>
    <main class="report">
      <section class="hero">
        <div>
          <p class="hero-kicker">${escapeHtml(serviceEstimate.estimateLevel)} Estimate Report</p>
          <h1>${escapeHtml(formData.changeName || "Estimate")}</h1>
          <p class="hero-meta">Generated ${escapeHtml(generatedAt)} | Feature: ${escapeHtml(formData.featureName || "-")} | ${escapeHtml(estimateAreaTitle)} | Dev + Test</p>
        </div>
        <div class="status-pill status-${escapeHtml(readinessStatusClass)}">${escapeHtml(readinessStatus)}</div>
      </section>

      ${renderPrintEstimateControls(estimateGovernance)}

      <section class="summary-grid">
        <div class="summary-card"><strong>Feature Name</strong><span>${escapeHtml(formData.featureName || "-")}</span></div>
        <div class="summary-card"><strong>Feature Reference</strong><span>${escapeHtml(formData.featureReference || "-")}</span></div>
        <div class="summary-card"><strong>FY</strong><span>${escapeHtml(formData.fy || "-")}</span></div>
        <div class="summary-card"><strong>Portfolio</strong><span>${escapeHtml(formData.portfolio || "-")}</span></div>
        <div class="summary-card"><strong>Prioritised</strong><span>${escapeHtml(formData.prioritised || "-")}</span></div>
        <div class="summary-card"><strong>Feature Link</strong><span>${renderPrintLink(formData.featureLink)}</span></div>
        <div class="summary-card"><strong>Feature Notes</strong><span>${escapeHtml(formData.featureNotes || "-")}</span></div>
        <div class="summary-card"><strong>Estimate Completed By</strong><span>${escapeHtml(formData.estimateCompletedBy || "-")}</span></div>
        <div class="summary-card"><strong>Team Allocation</strong><span>${escapeHtml(formData.teamAllocation || "-")}</span></div>
        <div class="summary-card"><strong>Target Sprints</strong><span>${escapeHtml(formData.targetSprints || "-")}</span></div>
        <div class="summary-card"><strong>Release Target</strong><span>${escapeHtml(formData.releaseTarget || "-")}</span></div>
      </section>

      <section class="metric-grid">
        <div class="metric-card highlight"><strong>${escapeHtml(serviceEstimate.estimateLevel)} Total</strong><span>${escapeHtml(formatPersonDays(serviceEstimate.totalPersonDays))}</span></div>
        <div class="metric-card"><strong>Duration</strong><span>${escapeHtml(durationValue)}</span></div>
        <div class="metric-card"><strong>Number Of Sprints</strong><span>${escapeHtml(sprintValue)}</span></div>
        <div class="metric-card"><strong>Engineers</strong><span>${escapeHtml(String(serviceEstimate.numberOfEngineers))}</span></div>
      </section>

      <div class="range-note">${escapeHtml(serviceEstimate.estimateLevel)} Range = Total ${escapeHtml(rangeTolerance)}</div>

      <section class="metric-grid">
        <div class="metric-card highlight"><strong>${escapeHtml(serviceEstimate.estimateLevel)} Range</strong><span>${escapeHtml(estimateRange)}</span></div>
        <div class="metric-card"><strong>Duration Range</strong><span>${escapeHtml(durationRangeValue)}</span></div>
        <div class="metric-card"><strong>Number Of Sprints Range</strong><span>${escapeHtml(sprintRangeValue)}</span></div>
        <div class="metric-card"><strong>WBS Total</strong><span>${escapeHtml(formatPersonDays(totalWorkBreakdownEffort))}</span></div>
      </section>

      <section class="narrative-grid">
        <article class="narrative-card">
          <h2>Overview</h2>
          <p>${escapeHtml(formData.overview || "-")}</p>
        </article>
        <article class="narrative-card">
          <h2>Scope</h2>
          <p>${escapeHtml(formData.scope || "-")}</p>
        </article>
      </section>

      <section class="section-card">
        <div class="section-heading">
          <h2 class="numbered-heading section-one">Delivery Readiness</h2>
          <small>Inputs used to evidence estimate confidence</small>
        </div>
        <table>
          <thead>
            <tr><th>Input</th><th>Status</th><th>Readiness State</th><th>Link</th><th>Comments</th></tr>
          </thead>
          <tbody>
            ${readinessCriteria.map((item) => `
              <tr>
                <td>${escapeHtml(item.label)}</td>
                <td>${escapeHtml(item.status || "-")}</td>
                <td><span class="badge badge-${escapeHtml((item.readinessState || "").includes("Not Met") ? (item.readinessState === "Not Met" ? "red" : "amber") : "green")}">${escapeHtml(item.readinessState || "-")}</span></td>
                <td>${item.documentLink ? `<a href="${escapeHtml(item.documentLink)}">${escapeHtml(item.documentLink)}</a>` : "-"}</td>
                <td>${escapeHtml(item.comments || "-")}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </section>

      <section class="section-card">
        <div class="section-heading">
          <h2 class="numbered-heading section-two">Work Breakdown Structure</h2>
          <small>${escapeHtml(String(workBreakdownItems.length))} item(s)</small>
        </div>
        <table>
          <thead>
            <tr><th>Description</th><th>Type</th><th>Change</th><th>Complexity</th><th>Effort</th></tr>
          </thead>
          <tbody>
            ${workBreakdownItems.length > 0 ? workBreakdownItems.map((item, index) => `
              <tr>
                <td>${escapeHtml(item.description || `Item ${index + 1}`)}</td>
                <td>${escapeHtml(item.type || "-")}</td>
                <td>${escapeHtml(item.change || "-")}</td>
                <td>${escapeHtml(item.complexity || "-")}</td>
                <td>${escapeHtml(formatPersonDays(getWorkBreakdownItemEffort(item)))}</td>
              </tr>
            `).join("") : `
              <tr><td colspan="5">No work breakdown items captured.</td></tr>
            `}
            <tr class="total-row"><td colspan="4">Work Breakdown Total</td><td>${escapeHtml(formatPersonDays(totalWorkBreakdownEffort))}</td></tr>
          </tbody>
        </table>
      </section>

      <section class="section-card">
        <div class="section-heading">
          <h2 class="numbered-heading section-three">Estimate Inputs</h2>
          <small>Calculation factors applied</small>
        </div>
        <table>
          <thead>
            <tr><th>Factor</th><th>Selection</th><th>Impact</th></tr>
          </thead>
          <tbody>
            ${serviceEstimate.factors.map((factor) => `
              <tr>
                <td>${escapeHtml(factor.label)}</td>
                <td>${escapeHtml(factor.selection)}</td>
                <td>${escapeHtml(factor.type === "multiplier" ? `x${factor.multiplier}` : formatSignedPersonDays(factor.adjustment))}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </section>

      <section class="section-card">
        <div class="section-heading">
          <h2 class="numbered-heading section-four">RAIDD</h2>
          <small>${escapeHtml(String(raiddItems.length))} item(s)</small>
        </div>
        <table>
          <thead>
            <tr><th>No.</th><th>Type</th><th>Description</th><th>Impact</th><th>Likelihood</th><th>Owner</th><th>Impact Date</th></tr>
          </thead>
          <tbody>
            ${raiddItems.length > 0 ? raiddItems.map((item) => `
              <tr>
                <td>${escapeHtml(item.number || "-")}</td>
                <td>${escapeHtml(item.type || "-")}</td>
                <td>${escapeHtml(item.description || "-")}</td>
                <td>${escapeHtml(item.impact || "-")}</td>
                <td>${escapeHtml(item.likelihood || "-")}</td>
                <td>${escapeHtml(item.owner || "-")}</td>
                <td>${escapeHtml(item.impactDate || "-")}</td>
              </tr>
            `).join("") : `
              <tr><td colspan="7">No RAIDD items captured.</td></tr>
            `}
          </tbody>
        </table>
      </section>

      <section class="section-card">
        <div class="section-heading">
          <h2 class="numbered-heading section-five">Gen AI Usage</h2>
          <small>Selected productivity assumptions</small>
        </div>
        <table>
          <thead>
            <tr><th>Activity</th><th>Tool</th><th>Efficiency Gain</th></tr>
          </thead>
          <tbody>
            ${usedGenAiItems.length > 0 ? usedGenAiItems.map((item) => `
              <tr>
                <td>${escapeHtml(item.activity)}</td>
                <td>${escapeHtml(item.tool)}</td>
                <td>${escapeHtml(item.efficiencyGain || "N/A")}</td>
              </tr>
            `).join("") : `
              <tr><td colspan="3">No Gen AI usage selected.</td></tr>
            `}
          </tbody>
        </table>
      </section>

      <p class="footer-note">Generated by EstiMate. This estimate is directional and should be reviewed as scope clarity improves.</p>
    </main>
  </body>
</html>`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderPrintLink(value) {
  const link = String(value || "").trim();
  if (!link) {
    return "-";
  }

  const safeLink = escapeHtml(link);
  return `<a href="${safeLink}">${safeLink}</a>`;
}

function renderCalculatedEstimates(
  serviceEstimate,
  nativeEstimate,
  reactEstimate,
  serviceEstimateConfig,
  nativeEstimateConfig,
  reactEstimateConfig,
  aiReviews,
  aiReviewLoadingKey,
  aiReviewErrors,
  onAiReview
) {
  if (!serviceEstimate && !nativeEstimate && !reactEstimate) {
    return React.createElement("section", { className: "card results-card" },
      React.createElement("div", { className: "card-header" },
        React.createElement("div", null,
          React.createElement("p", { className: "eyebrow" }, "Calculated Estimate"),
          React.createElement("h2", null, "No Estimate Generated Yet")
        )
      ),
      React.createElement("p", { className: "placeholder-copy" }, "Populate the change details, choose a level, and calculate an estimate to see the breakdown here.")
    );
  }

  return React.createElement("section", { className: "results-stack" },
    serviceEstimate ? renderResultSection(serviceEstimate, serviceEstimateConfig, aiReviews, aiReviewLoadingKey, aiReviewErrors, onAiReview) : null,
    nativeEstimate ? renderResultSection(nativeEstimate, nativeEstimateConfig, aiReviews, aiReviewLoadingKey, aiReviewErrors, onAiReview) : null,
    reactEstimate ? renderResultSection(reactEstimate, reactEstimateConfig, aiReviews, aiReviewLoadingKey, aiReviewErrors, onAiReview) : null
  );
}

function renderResultSection(estimate, estimateConfig, aiReviews, aiReviewLoadingKey, aiReviewErrors, onAiReview) {
  const reviewKey = getEstimateReviewKey(estimate);
  const review = aiReviews[reviewKey];
  const reviewError = aiReviewErrors[reviewKey];
  const isReviewLoading = aiReviewLoadingKey === reviewKey;

  return React.createElement("section", { className: "card results-card", key: `${estimate.type}-${estimate.estimateLevel}` },
    React.createElement("div", { className: "card-header" },
      React.createElement("div", null,
        React.createElement("p", { className: "eyebrow" }, "Calculated Estimate"),
        React.createElement("h2", null, estimate.changeName)
      ),
      React.createElement("div", { className: "result-header-actions" },
        React.createElement("button", {
          type: "button",
          className: "secondary-button ai-review-button",
          disabled: isReviewLoading,
          onClick: () => onAiReview(estimate)
        }, isReviewLoading ? "Reviewing..." : "Quality Review"),
        React.createElement("div", { className: "result-level-badge" }, estimate.estimateLevel)
      )
    ),
    estimate.calculatorType === "reactWorkbookL1"
      ? renderReactWorkbookLevel1Estimate(estimate, estimateConfig)
      : estimate.type === "native"
        ? renderMultiplierEstimate(estimate, estimateConfig)
        : renderAdditiveEstimate(estimate, estimateConfig),
    review || reviewError ? renderAiReviewPanel(review, reviewError) : null
  );
}

function renderAiReviewPanel(review, reviewError) {
  return React.createElement("section", { className: "ai-review-panel" },
    React.createElement("div", { className: "ai-review-heading" },
      React.createElement("p", { className: "eyebrow" }, "Quality Review"),
      React.createElement("h3", null, "Estimate Challenge And Learning")
    ),
    reviewError ? React.createElement("p", { className: "ai-review-warning" },
      `${reviewError} A local review has been shown using the current estimate only.`
    ) : null,
    review ? React.createElement(React.Fragment, null,
      React.createElement("p", { className: "ai-review-summary" }, review.summary),
      React.createElement("div", { className: "ai-review-grid" },
        renderAiReviewList("Recommendations", review.recommendations),
        renderAiReviewList("Risk Flags", review.riskFlags)
      ),
      React.createElement("div", { className: "ai-review-actuals" },
        React.createElement("strong", null, "Saved Estimate Calibration"),
        React.createElement("p", null, review.calibrationInsight || "Calibration uses saved estimates only.")
      ),
      React.createElement("div", { className: "ai-review-actuals" },
        React.createElement("strong", null, "Actuals Insight"),
        React.createElement("p", null, review.actualsInsight)
      ),
      renderSavedCalibrationEstimates(review.similarEstimates)
    ) : null
  );
}

function renderAiReviewList(title, items = []) {
  return React.createElement("div", { className: "ai-review-list", key: title },
    React.createElement("h4", null, title),
    items.length
      ? React.createElement("ul", null, items.map((item) => React.createElement("li", { key: item }, item)))
      : React.createElement("p", null, "None identified.")
  );
}

function renderSavedCalibrationEstimates(similarEstimates = []) {
  if (!similarEstimates.length) {
    return React.createElement("p", { className: "ai-review-empty" }, "No similar saved estimates are available for this size and complexity yet.");
  }

  return React.createElement("div", { className: "similar-estimates" },
    React.createElement("h4", null, "Similar Estimates Based On Size And Complexity"),
    similarEstimates.map((estimate) => React.createElement("div", { className: "similar-estimate-row", key: estimate.id },
      React.createElement("span", null, estimate.changeName),
      React.createElement("span", null, estimate.estimateLevel),
      React.createElement("span", null, estimate.estimatedPersonDays ? formatPersonDays(estimate.estimatedPersonDays) : "Estimate N/A"),
      React.createElement("span", null, estimate.actualPersonDays ? `${formatPersonDays(estimate.actualPersonDays)} actual` : "Actuals N/A"),
      React.createElement("small", null, estimate.reason)
    ))
  );
}

function getEstimateReviewKey(estimate) {
  return `${estimate.estimateLevel}-${estimate.type}-${estimate.changeName}`;
}

function buildLocalAiReview(estimate) {
  const total = Number(estimate.totalPersonDays) || 0;

  return {
    summary: `Local Quality Review for ${estimate.estimateLevel} ${estimate.type}: current total is ${formatPersonDays(total)}. Saved estimate comparison needs the server app on port 8080.`,
    recommendations: [
      "Use this as an advisory challenge, not a replacement for the rule-based estimate.",
      "Start the Node.js server app to compare this estimate against saved estimates and actual delivery outcomes.",
      "Once actuals are captured, compare estimate variance before reusing the number for a similar change."
    ],
    riskFlags: [
      "No saved-estimate comparison was available in this browser-only review."
    ],
    calibrationInsight: "Calibration uses saved estimates only. Start the Node.js server app to find comparable saved estimates for this review.",
    actualsInsight: "Actuals insight is not available until saved estimates include actual person-day values.",
    similarEstimates: [],
    generatedAt: new Date().toISOString()
  };
}

function toggleCard(label, isSelected, onClick, isSingleSelect = false, variant = "default") {
  const singleSelectDescription = variant === "landing" && label.startsWith("Level ")
    ? `Create ${label} Estimate`
    : "Available";

  return React.createElement("button", {
      key: label,
      type: "button",
      className: `toggle-card${isSelected ? " is-selected" : ""}${variant === "landing" ? " landing-toggle-card" : ""}`,
      onClick
    },
    React.createElement("p", null, label),
    React.createElement("span", { className: "toggle-indicator" }, isSingleSelect ? (isSelected ? "Selected" : singleSelectDescription) : (isSelected ? "Yes" : "No"))
  );
}

function renderLevelOneTabs(activeTab, setActiveTab, tabContent) {
  return React.createElement("section", { className: "level-one-workspace" },
    React.createElement("div", { className: "tab-list", role: "tablist", "aria-label": "Detailed estimate data sections" },
      levelOneTabs.map((tab) => (
        React.createElement("button", {
          key: tab.key,
          type: "button",
          role: "tab",
          "aria-selected": activeTab === tab.key,
          className: `tab-button${activeTab === tab.key ? " is-active" : ""}`,
          onClick: () => setActiveTab(tab.key)
        }, tab.label)
      ))
    ),
    React.createElement("div", { className: "tab-panel", role: "tabpanel" },
      tabContent[activeTab]
    )
  );
}

function areServicePanelsComplete(completionState) {
  return Object.values(completionState).every(Boolean);
}

function areLevelOneHeaderFieldsComplete(formData) {
  return Boolean(formData) && levelOneRequiredHeaderFields.every((field) => {
    const value = formData[field];
    return typeof value === "string" ? value.trim().length > 0 : Boolean(value);
  });
}

function getServicePanelButtonClass(isComplete) {
  return `secondary-button service-panel-button${isComplete ? " is-complete" : " is-outstanding"}`;
}

function extractFeatureChoices(estimates) {
  const choices = new Map();
  [...estimates].sort((a, b) => String(a.updatedAt || a.createdAt || "").localeCompare(String(b.updatedAt || b.createdAt || ""))).forEach(estimate => {
    const reference = getSavedEstimateFeatureReference(estimate);
    if (!reference) return;
    const form = estimate.payload?.service?.formData || {};
    choices.set(reference.toLowerCase(), { reference, name: getSavedEstimateFeatureName(estimate), link: getSavedEstimateFeatureLink(estimate), notes: form.featureNotes || "" });
  });
  return [...choices.values()].sort((a, b) => a.reference.localeCompare(b.reference));
}

function renderFeatureNameField(featureName, featureReference, featureLink, featureNotes, featureNameOptions,
  onChangeFeatureName, onChangeFeatureReference, onChangeFeatureLink, onChangeFeatureNotes, onCreateFeatureName) {
  const choices = [...featureNameOptions];
  if (featureReference && !choices.some(feature => feature.reference === featureReference)) {
    choices.push({ reference: featureReference, name: featureName, link: featureLink, notes: featureNotes });
  }
  return React.createElement("section", { className: "feature-name-panel feature-picker-panel", "aria-label": "Feature Details" },
    React.createElement("div", { className: "feature-picker-heading" },
      React.createElement("div", null, React.createElement("h3", null, "Feature Details"),
        React.createElement("p", null, "Choose an existing feature or create one for this estimate.")),
      React.createElement("button", { type: "button", className: "secondary-button compact-action-button", onClick: onCreateFeatureName }, "+ Create New Feature")),
    React.createElement("label", { className: "field feature-reference-field" },
      React.createElement("span", null, "Feature Reference"),
      React.createElement("select", { value: featureReference || "", onChange: event => {
        if (event.target.value === "__create_feature__") { onCreateFeatureName(); return; }
        const feature = choices.find(item => item.reference === event.target.value);
        onChangeFeatureReference(feature?.reference || ""); onChangeFeatureName(feature?.name || "");
        onChangeFeatureLink(feature?.link || ""); onChangeFeatureNotes(feature?.notes || "");
      } }, React.createElement("option", { value: "" }, "Select an existing feature"),
        choices.map(feature => React.createElement("option", { key: feature.reference, value: feature.reference }, feature.reference + (feature.name ? " — " + feature.name : ""))),
        React.createElement("option", { value: "__create_feature__" }, "+ Create New Feature"))),
    React.createElement("label", { className: "field" }, React.createElement("span", null, "Feature Name"),
      React.createElement("input", { value: featureName || "", readOnly: true, placeholder: "Populated from the selected feature" })),
    React.createElement("label", { className: "field feature-link-field" }, React.createElement("span", null, "Feature Link"),
      React.createElement("input", { type: "url", value: featureLink || "", placeholder: "https://…", onChange: event => onChangeFeatureLink(event.target.value) })),
    React.createElement("label", { className: "field feature-notes-field" }, React.createElement("span", null, "Feature Notes"),
      React.createElement("textarea", { value: featureNotes || "", placeholder: "Add context for this feature", onChange: event => onChangeFeatureNotes(event.target.value) })),
    React.createElement("p", { className: "feature-name-hint" }, "New features become available to other estimates when you save this estimate."));
}

function renderEstimatePlanningFields(formData, updateMetadata) {
  const planningFields = [
    { key: "fy", label: "FY", placeholder: "Select financial year", options: ["25/26", "26/27"] },
    { key: "portfolio", label: "Portfolio", placeholder: "Select portfolio", options: portfolioOptions },
    { key: "prioritised", label: "Prioritised", placeholder: "Select priority status", options: ["Yes", "No"] }
  ];
  return React.createElement("fieldset", { className: "estimate-planning-panel" },
    React.createElement("legend", null, "Planning Details"),
    React.createElement("div", { className: "field-grid estimate-planning-fields" },
      planningFields.map(({ key, label, placeholder, options }) =>
        React.createElement("label", { className: "field", key },
          React.createElement("span", null, label),
          React.createElement("select", {
            value: formData[key] || "",
            className: formData[key] ? "planning-selected" : "planning-placeholder",
            onChange: event => updateMetadata(key, event.target.value)
          }, React.createElement("option", { value: "" }, placeholder),
          options.map(option => React.createElement("option", { key: option, value: option }, option))))))
  );
}

function renderLevelOneEstimateHeaderFields(
  formData,
  updateFormValue,
  updateEstimateMetadataValue,
  featureNameOptions,
  onChangeFeatureName,
  onCreateFeatureName,
  onEditFeatureName
) {
  return React.createElement("div", { className: "level-one-data-capture" },
    React.createElement("section", { className: "level-one-summary-card" },
      React.createElement("div", { className: "level-one-section-heading" },
        React.createElement("p", { className: "eyebrow" }, "Estimate Summary"),
        React.createElement("h2", null, "Core Details")
      ),
      React.createElement("div", { className: "level-one-change-name" },
        fieldText(
          "Change Name",
          formData.changeName,
          (event) => updateFormValue("changeName", event.target.value),
          false,
          true,
          "Example: Push Preference Centre"
        )
      ),
      renderFeatureNameField(
        formData.featureName,
        formData.featureReference,
        formData.featureLink,
        formData.featureNotes,
        featureNameOptions,
        onChangeFeatureName,
        (value) => updateEstimateMetadataValue("featureReference", value),
        (value) => updateEstimateMetadataValue("featureLink", value),
        (value) => updateEstimateMetadataValue("featureNotes", value),
        onCreateFeatureName,
        onEditFeatureName
      ),
      renderEstimatePlanningFields(formData, updateEstimateMetadataValue),
      React.createElement("div", { className: "level-one-compact-fields" },
        React.createElement("div", { className: "level-one-meta-card" },
          fieldText(
            "Estimate Completed by",
            formData.estimateCompletedBy,
            (event) => updateFormValue("estimateCompletedBy", event.target.value),
            false,
            false,
            "Example: Trent"
          )
        ),
        React.createElement("div", { className: "level-one-meta-card" },
          fieldText(
            "Team Allocation",
            formData.teamAllocation,
            (event) => updateFormValue("teamAllocation", event.target.value),
            false,
            false,
            "Example: Mekong"
          )
        ),
        React.createElement("div", { className: "level-one-meta-card" },
          fieldText(
            "Target Sprints",
            formData.targetSprints,
            (event) => updateFormValue("targetSprints", event.target.value),
            false,
            false,
            "Example: S4-S8"
          )
        ),
        React.createElement("div", { className: "level-one-meta-card" },
          fieldText(
            "Release Target",
            formData.releaseTarget,
            (event) => updateFormValue("releaseTarget", event.target.value),
            false,
            false,
            "Example: R155"
          )
        )
      )
    ),
    React.createElement("section", { className: "level-one-summary-card level-one-narrative-card" },
      React.createElement("div", { className: "level-one-section-heading" },
        React.createElement("p", { className: "eyebrow" }, "Scope Narrative"),
        React.createElement("h2", null, "What Is Changing")
      ),
      React.createElement("div", { className: "field-grid level-one-header-fields" },
        fieldTextarea(
          "Overview",
          formData.overview,
          (event) => updateFormValue("overview", event.target.value),
          false,
          false,
          "Example: Service and gateway changes for the new centralised preference center in the app where customers can choose and manage which categories of push notifications they receive, improving user control and supporting future notification use cases"
        ),
        fieldTextarea(
          "Scope",
          formData.scope,
          (event) => updateFormValue("scope", event.target.value),
          false,
          false,
          "Example: Gateway changes for the centralised push preference centre, Get and Set preferences CEP integration through graph gateway, Error handling and auditing changes."
        )
      )
    )
  );
}

function renderStandardServiceChangeCard(
  fields,
  serviceEstimateConfig,
  formData,
  updateFormValue,
  onSubmit,
  loading,
  isEnabled,
  error
) {
  return React.createElement("form", { className: "card form-card", onSubmit },
    React.createElement("div", { className: "card-header" },
      React.createElement("div", null,
        React.createElement("p", { className: "eyebrow" }, "Change Details"),
        React.createElement("h2", null, "Digital Service Change")
      )
    ),
    React.createElement("div", { className: "field-grid" },
      fields.map((field) => (
        renderDynamicField(field, formData[field.key], updateFormValue, !isEnabled)
      ))
    ),
    React.createElement("button", {
      className: "primary-button",
      type: "submit",
      disabled: loading || !isEnabled
    }, loading ? "Calculating..." : "Calculate Service Estimate"),
    error ? React.createElement("p", { className: "error-text" }, error) : null
  );
}

function renderServiceChangeCard(
  fields,
  serviceEstimateConfig,
  formData,
  updateFormValue,
  workBreakdownItemCount,
  selectedEstimateLevel,
  onSubmit,
  loading,
  isHeaderComplete,
  isEnabled,
  error,
  activeServicePanel,
  setActiveServicePanel,
  servicePanelCompletion,
  markServicePanelComplete,
  workBreakdownItems,
  editingWorkBreakdownItemId,
  setEditingWorkBreakdownItemId,
  addWorkBreakdownItem,
  updateWorkBreakdownItem,
  removeWorkBreakdownItem,
  raiddItems,
  editingRaiddItemId,
  setEditingRaiddItemId,
  addRaiddItem,
  updateRaiddItem,
  removeRaiddItem,
  genAiUsageItems,
  editingGenAiUsageItemId,
  setEditingGenAiUsageItemId,
  addGenAiUsageItem,
  updateGenAiUsageItem,
  removeGenAiUsageItem,
  readinessCriteria,
  updateReadinessCriteria,
  title = "Service Change Details",
  hiddenFieldKeys = levelOneHiddenServiceFieldKeys,
  calculateButtonLabel = "Calculate Service Estimate",
  estimateArea = "service"
) {
  const isReadyToCalculate = isHeaderComplete && areServicePanelsComplete(servicePanelCompletion);
  const visibleFields = fields.filter((field) => !hiddenFieldKeys.includes(field.key));

  return React.createElement("form", { className: "card form-card", onSubmit },
    React.createElement("div", { className: "card-header" },
      React.createElement("div", null,
        React.createElement("p", { className: "eyebrow" }, "Change Details"),
        React.createElement("h2", null, title)
      )
    ),
    React.createElement("div", { className: "field-grid" },
      visibleFields.map((field) => (
        renderDynamicField(field, formData[field.key], updateFormValue, !isEnabled)
      )),
      fieldNumber(
        "numberOfEngineers",
        serviceEstimateConfig.deliveryPlanning.numberOfEngineersLabel,
        formData.numberOfEngineers,
        (event) => updateFormValue("numberOfEngineers", Number(event.target.value)),
        1,
        !isEnabled,
        serviceEstimateConfig.deliveryPlanning.minNumberOfEngineers
      )
    ),
    React.createElement("div", { className: "service-action-stack" },
      React.createElement("div", { className: "work-breakdown-actions" },
        React.createElement("button", {
          className: getServicePanelButtonClass(servicePanelCompletion.workBreakdown),
          type: "button",
          disabled: !isEnabled,
          onClick: () => {
            markServicePanelComplete("workBreakdown");
            setActiveServicePanel(activeServicePanel === "workBreakdown" ? "" : "workBreakdown");
            if (activeServicePanel !== "workBreakdown" && workBreakdownItems.length === 0) {
              addWorkBreakdownItem();
            }
          }
        },
          React.createElement("span", null, "Create Work Breakdown"),
          React.createElement("small", null, servicePanelCompletion.workBreakdown ? "Completed" : "Outstanding")
        ),
        React.createElement("button", {
          className: getServicePanelButtonClass(servicePanelCompletion.raidd),
          type: "button",
          disabled: !isEnabled,
          onClick: () => {
            markServicePanelComplete("raidd");
            setActiveServicePanel(activeServicePanel === "raidd" ? "" : "raidd");
            if (activeServicePanel !== "raidd" && raiddItems.length === 0) {
              addRaiddItem();
            }
          }
        },
          React.createElement("span", null, "Create RAIDD"),
          React.createElement("small", null, servicePanelCompletion.raidd ? "Completed" : "Outstanding")
        ),
        React.createElement("button", {
          className: getServicePanelButtonClass(servicePanelCompletion.genAiUsage),
          type: "button",
          disabled: !isEnabled,
          onClick: () => {
            markServicePanelComplete("genAiUsage");
            setActiveServicePanel(activeServicePanel === "genAiUsage" ? "" : "genAiUsage");
          }
        },
          React.createElement("span", null, "Gen AI Usage"),
          React.createElement("small", null, servicePanelCompletion.genAiUsage ? "Completed" : "Outstanding")
        ),
        React.createElement("button", {
          className: getServicePanelButtonClass(servicePanelCompletion.readinessCriteria),
          type: "button",
          disabled: !isEnabled,
          onClick: () => {
            markServicePanelComplete("readinessCriteria");
            setActiveServicePanel(activeServicePanel === "readinessCriteria" ? "" : "readinessCriteria");
          }
        },
          React.createElement("span", null, "Readiness Criteria"),
          React.createElement("small", null, servicePanelCompletion.readinessCriteria ? "Completed" : "Outstanding")
        )
      ),
      React.createElement("button", {
        className: "primary-button service-calculate-button",
        type: "submit",
        disabled: loading || !isEnabled || !isReadyToCalculate
      }, loading ? "Calculating..." : calculateButtonLabel)
    ),
    !isHeaderComplete ? React.createElement("p", { className: "helper-text" },
      `Complete the ${selectedEstimateLevel} header fields before calculating the ${title.replace(" Details", "").toLowerCase()} estimate.`
    ) : null,
    activeServicePanel === "workBreakdown" ? renderServiceWorkBreakdown(
      estimateArea,
      workBreakdownItems,
      editingWorkBreakdownItemId,
      setEditingWorkBreakdownItemId,
      addWorkBreakdownItem,
      updateWorkBreakdownItem,
      removeWorkBreakdownItem,
      !isEnabled
    ) : null,
    activeServicePanel === "raidd" ? renderRaidd(
      raiddItems,
      editingRaiddItemId,
      setEditingRaiddItemId,
      addRaiddItem,
      updateRaiddItem,
      removeRaiddItem,
      !isEnabled
    ) : null,
    activeServicePanel === "genAiUsage" ? renderGenAiUsage(
      genAiUsageItems,
      editingGenAiUsageItemId,
      setEditingGenAiUsageItemId,
      addGenAiUsageItem,
      updateGenAiUsageItem,
      removeGenAiUsageItem,
      !isEnabled
    ) : null,
    activeServicePanel === "readinessCriteria" ? renderReadinessCriteria(
      readinessCriteria,
      updateReadinessCriteria,
      !isEnabled
    ) : null,
    error ? React.createElement("p", { className: "error-text" }, error) : null
  );
}

function renderReadinessCriteria(criteria, updateCriteria, disabled) {
  return React.createElement("section", { className: "readiness-panel" },
    React.createElement("div", { className: "work-breakdown-header" },
      React.createElement("div", null,
        React.createElement("p", { className: "eyebrow" }, "Readiness Criteria"),
        React.createElement("h3", null, "Delivery Readiness")
      )
    ),
    React.createElement("div", { className: "readiness-list" },
      criteria.map((item) => React.createElement("div", { className: "readiness-item", key: item.key },
        React.createElement("h4", null, item.label),
        React.createElement("div", { className: "field-grid" },
          fieldSelect(
            `${item.key}-status`,
            "Status",
            item.status,
            (event) => updateCriteria(item.key, "status", event.target.value),
            getReadinessStatusOptions(item),
            disabled
          ),
          React.createElement("label", { className: "field" },
            React.createElement("span", null, "Document Link"),
            React.createElement("input", {
              type: "url",
              value: item.documentLink,
              onChange: (event) => updateCriteria(item.key, "documentLink", event.target.value),
              placeholder: "https://...",
              disabled
            })
          ),
          fieldSelect(
            `${item.key}-readiness-state`,
            "Readiness State",
            item.readinessState,
            (event) => updateCriteria(item.key, "readinessState", event.target.value),
            readinessStateOptions,
            disabled
          ),
          React.createElement("label", { className: "field" },
            React.createElement("span", null, "Comments"),
            React.createElement("textarea", {
              value: item.comments,
              onChange: (event) => updateCriteria(item.key, "comments", event.target.value),
              placeholder: "Add any comments",
              disabled
            })
          )
        )
      ))
    )
  );
}

function getReadinessStatusOptions(item) {
  return item.key === "siWalkthroughComplete" ? siWalkthroughStatusOptions : readinessStatusOptions;
}

function renderGenAiUsage(items, editingItemId, setEditingItemId, addItem, updateItem, removeItem, disabled) {
  const editingItem = items.find((item) => item.id === editingItemId);
  const usedCount = items.filter((item) => item.isUsed).length;

  return React.createElement("section", { className: "genai-panel" },
    React.createElement("div", { className: "work-breakdown-header" },
      React.createElement("div", null,
        React.createElement("p", { className: "eyebrow" }, "Gen AI Usage"),
        React.createElement("h3", null, "Efficiency Activities")
      ),
      React.createElement("strong", null, `${usedCount} selected`)
    ),
    editingItem ? renderGenAiUsageEditor(
      editingItem,
      updateItem,
      () => setEditingItemId(""),
      disabled
    ) : null,
    genAiCategoryOptions.map((category) => renderGenAiUsageGroup(
      category,
      items.filter((item) => item.category === category),
      setEditingItemId,
      updateItem,
      removeItem,
      disabled
    )),
    React.createElement("button", {
      className: "secondary-button add-breakdown-button",
      type: "button",
      disabled,
      onClick: addItem
    }, "Add Gen AI Item")
  );
}

function renderGenAiUsageGroup(category, items, setEditingItemId, updateItem, removeItem, disabled) {
  return React.createElement("div", { className: "genai-table-wrap", key: category },
    React.createElement("div", { className: "genai-section-title" }, category),
    React.createElement("div", { className: "genai-table" },
      React.createElement("div", { className: "genai-row genai-head" },
        React.createElement("span", null, category),
        React.createElement("span", null, "Tool"),
        React.createElement("span", null, "Efficiency Gain %"),
        React.createElement("span", null, "Using")
      ),
      items.map((item) => React.createElement("div", { className: "genai-row", key: item.id },
        React.createElement("span", null, item.activity || "New Gen AI activity"),
        React.createElement("span", null, item.tool || "Not set"),
        React.createElement("span", null, item.efficiencyGain || "N/A"),
        React.createElement("span", { className: "genai-actions" },
          React.createElement("label", { className: "checkbox-field" },
            React.createElement("input", {
              type: "checkbox",
              checked: item.isUsed,
              onChange: (event) => updateItem(item.id, "isUsed", event.target.checked),
              disabled
            }),
            React.createElement("span", null, item.isUsed ? "Yes" : "No")
          ),
          React.createElement("button", {
            className: "secondary-button compact-action-button",
            type: "button",
            disabled,
            onClick: () => setEditingItemId(item.id)
          }, "Modify"),
          React.createElement("button", {
            className: "remove-breakdown-button compact-action-button",
            type: "button",
            disabled,
            onClick: () => removeItem(item.id)
          }, "Remove")
        )
      ))
    )
  );
}

function renderGenAiUsageEditor(item, updateItem, closeEditor, disabled) {
  return React.createElement("div", { className: "genai-editor" },
    React.createElement("div", { className: "work-breakdown-item-heading" },
      React.createElement("strong", null, "Modify Gen AI Item"),
      React.createElement("span", null, item.isUsed ? "Using" : "Not Using")
    ),
    React.createElement("div", { className: "field-grid" },
      fieldSelect(
        `${item.id}-category`,
        "Category",
        item.category,
        (event) => updateItem(item.id, "category", event.target.value),
        genAiCategoryOptions,
        disabled
      ),
      React.createElement("label", { className: "field" },
        React.createElement("span", null, "Dev/Test Activity"),
        React.createElement("input", {
          type: "text",
          value: item.activity,
          onChange: (event) => updateItem(item.id, "activity", event.target.value),
          disabled
        })
      ),
      React.createElement("label", { className: "field" },
        React.createElement("span", null, "Tool"),
        React.createElement("input", {
          type: "text",
          value: item.tool,
          onChange: (event) => updateItem(item.id, "tool", event.target.value),
          disabled
        })
      ),
      React.createElement("label", { className: "field" },
        React.createElement("span", null, "Efficiency Gain %"),
        React.createElement("input", {
          type: "text",
          value: item.efficiencyGain,
          onChange: (event) => updateItem(item.id, "efficiencyGain", event.target.value),
          disabled
        })
      ),
      React.createElement("label", { className: "checkbox-field genai-editor-checkbox" },
        React.createElement("input", {
          type: "checkbox",
          checked: item.isUsed,
          onChange: (event) => updateItem(item.id, "isUsed", event.target.checked),
          disabled
        }),
        React.createElement("span", null, "Using This Item")
      )
    ),
    React.createElement("div", { className: "work-breakdown-row-actions" },
      React.createElement("button", {
        className: "secondary-button compact-action-button",
        type: "button",
        disabled,
        onClick: closeEditor
      }, "Done")
    )
  );
}

function renderRaidd(items, editingItemId, setEditingItemId, addItem, updateItem, removeItem, disabled) {
  const editingItem = items.find((item) => item.id === editingItemId);

  return React.createElement("section", { className: "raidd-panel" },
    React.createElement("div", { className: "work-breakdown-header" },
      React.createElement("div", null,
        React.createElement("p", { className: "eyebrow" }, "RAIDD"),
        React.createElement("h3", null, "Risks, Assumptions, Issues, Dependencies And Decisions")
      ),
      React.createElement("strong", null, `${items.length} item${items.length === 1 ? "" : "s"}`)
    ),
    editingItem ? renderRaiddEditor(
      editingItem,
      updateItem,
      () => setEditingItemId(""),
      disabled
    ) : null,
    items.length === 0
      ? React.createElement("p", { className: "placeholder-copy" }, "Add RAIDD items to capture delivery considerations.")
      : React.createElement("div", { className: "raidd-list" },
        items.map((item) => renderRaiddItem(
          item,
          setEditingItemId,
          removeItem,
          disabled
        ))
      ),
    React.createElement("button", {
      className: "secondary-button add-breakdown-button",
      type: "button",
      disabled,
      onClick: addItem
    }, "Add RAIDD Item")
  );
}

function renderRaiddEditor(item, updateItem, closeEditor, disabled) {
  return React.createElement("div", { className: "raidd-editor" },
    React.createElement("div", { className: "work-breakdown-item-heading" },
      React.createElement("strong", null, `Modify RAIDD ${item.number}`),
      React.createElement("span", null, item.type)
    ),
    React.createElement("div", { className: "field-grid" },
      fieldReadOnly("RAIDD Number", String(item.number)),
      fieldSelect(
        `${item.id}-type`,
        "Type",
        item.type,
        (event) => updateItem(item.id, "type", event.target.value),
        raiddTypeOptions,
        disabled
      ),
      React.createElement("label", { className: "field" },
        React.createElement("span", null, "Description"),
        React.createElement("textarea", {
          value: item.description,
          onChange: (event) => updateItem(item.id, "description", event.target.value),
          placeholder: "Describe the RAIDD item",
          disabled
        })
      ),
      React.createElement("label", { className: "field" },
        React.createElement("span", null, "Impact"),
        React.createElement("textarea", {
          value: item.impact,
          onChange: (event) => updateItem(item.id, "impact", event.target.value),
          placeholder: "Describe the potential impact",
          disabled
        })
      ),
      fieldSelect(
        `${item.id}-likelihood`,
        "Likelihood",
        item.likelihood,
        (event) => updateItem(item.id, "likelihood", event.target.value),
        raiddLikelihoodOptions,
        disabled
      ),
      React.createElement("label", { className: "field" },
        React.createElement("span", null, "Owner"),
        React.createElement("input", {
          type: "text",
          value: item.owner,
          onChange: (event) => updateItem(item.id, "owner", event.target.value),
          disabled
        })
      ),
      React.createElement("label", { className: "field" },
        React.createElement("span", null, "Impact Date"),
        React.createElement("input", {
          type: "date",
          value: item.impactDate,
          onChange: (event) => updateItem(item.id, "impactDate", event.target.value),
          disabled
        })
      )
    ),
    React.createElement("div", { className: "work-breakdown-row-actions" },
      React.createElement("button", {
        className: "secondary-button compact-action-button",
        type: "button",
        disabled,
        onClick: closeEditor
      }, "Done")
    )
  );
}

function renderRaiddItem(item, setEditingItemId, removeItem, disabled) {
  return React.createElement("div", { className: "raidd-row", key: item.id },
    React.createElement("div", { className: "work-breakdown-row-main" },
      React.createElement("strong", null, `#${item.number} ${item.description || item.type}`),
      React.createElement("span", null, `${item.type} / ${item.likelihood}${item.owner ? ` / ${item.owner}` : ""}${item.impactDate ? ` / ${item.impactDate}` : ""}`)
    ),
    React.createElement("span", { className: "work-breakdown-effort-pill" }, item.type),
    React.createElement("div", { className: "work-breakdown-row-actions" },
      React.createElement("button", {
        className: "secondary-button compact-action-button",
        type: "button",
        disabled,
        onClick: () => setEditingItemId(item.id)
      }, "Modify"),
      React.createElement("button", {
        className: "remove-breakdown-button compact-action-button",
        type: "button",
        disabled,
        onClick: () => removeItem(item.id)
      }, "Remove")
    )
  );
}

function renderServiceWorkBreakdown(estimateArea, items, editingItemId, setEditingItemId, addItem, updateItem, removeItem, disabled) {
  const totalEffort = items.reduce((sum, item) => sum + getWorkBreakdownEffort(item.complexity), 0);
  const editingItem = items.find((item) => item.id === editingItemId);
  const typeOptions = estimateArea === "service" ? workBreakdownTypeOptions : componentWorkBreakdownTypeOptions;

  return React.createElement("section", { className: "work-breakdown-panel" },
    React.createElement("div", { className: "work-breakdown-header" },
      React.createElement("div", null,
        React.createElement("p", { className: "eyebrow" }, "Work Breakdown"),
        React.createElement("h3", null, estimateArea === "service" ? "Service Items" : "Component And Screen Items")
      ),
      React.createElement("strong", null, `${formatNumber(totalEffort)} PD`)
    ),
    editingItem ? renderServiceWorkBreakdownEditor(
      editingItem,
      typeOptions,
      updateItem,
      () => setEditingItemId(""),
      disabled
    ) : null,
    items.length === 0
      ? React.createElement("p", { className: "placeholder-copy" }, "Add items to build a service work breakdown.")
      : React.createElement("div", { className: "work-breakdown-list" },
        items.map((item, index) => renderServiceWorkBreakdownItem(
          item,
          index,
          setEditingItemId,
          removeItem,
          disabled
        ))
      ),
    React.createElement("button", {
      className: "secondary-button add-breakdown-button",
      type: "button",
      disabled,
      onClick: addItem
    }, "Add Item")
  );
}

function renderServiceWorkBreakdownEditor(item, typeOptions, updateItem, closeEditor, disabled) {
  return React.createElement("div", { className: "work-breakdown-editor" },
    React.createElement("div", { className: "work-breakdown-item-heading" },
      React.createElement("strong", null, "Modify Item"),
      React.createElement("span", null, `${formatNumber(getWorkBreakdownEffort(item.complexity))} PD`)
    ),
    React.createElement("div", { className: "field-grid" },
      React.createElement("label", { className: "field" },
        React.createElement("span", null, "Description"),
        React.createElement("input", {
          type: "text",
          value: item.description,
          onChange: (event) => updateItem(item.id, "description", event.target.value),
          disabled
        })
      ),
      fieldSelect(
        `${item.id}-type`,
        "Type",
        item.type,
        (event) => updateItem(item.id, "type", event.target.value),
        typeOptions,
        disabled
      ),
      fieldSelect(
        `${item.id}-change`,
        "Change",
        item.change,
        (event) => updateItem(item.id, "change", event.target.value),
        workBreakdownChangeOptions,
        disabled
      ),
      fieldSelect(
        `${item.id}-complexity`,
        "Complexity",
        item.complexity,
        (event) => updateItem(item.id, "complexity", event.target.value),
        Object.keys(workBreakdownComplexityEffort),
        disabled
      )
    ),
    React.createElement("div", { className: "work-breakdown-row-actions" },
      React.createElement("button", {
        className: "secondary-button compact-action-button",
        type: "button",
        disabled,
        onClick: closeEditor
      }, "Done")
    )
  );
}

function renderServiceWorkBreakdownItem(item, index, setEditingItemId, removeItem, disabled) {
  return React.createElement("div", { className: "work-breakdown-row", key: item.id },
    React.createElement("div", { className: "work-breakdown-row-main" },
      React.createElement("strong", null, item.description || `Item ${index + 1}`),
      React.createElement("span", null, `${item.type} / ${item.change} / ${item.complexity}`)
    ),
    React.createElement("span", { className: "work-breakdown-effort-pill" }, `${formatNumber(getWorkBreakdownEffort(item.complexity))} PD`),
    React.createElement("div", { className: "work-breakdown-row-actions" },
      React.createElement("button", {
        className: "secondary-button compact-action-button",
        type: "button",
        disabled,
        onClick: () => setEditingItemId(item.id)
      }, "Modify"),
      React.createElement("button", {
        className: "remove-breakdown-button compact-action-button",
        type: "button",
        disabled,
        onClick: () => removeItem(item.id)
      }, "Remove")
    )
  );
}

function renderEstimateCard(title, fields, estimateConfig, formData, updateFormValue, onSubmit, loading, isEnabled, buttonLabel, keyPrefix) {
  return React.createElement("form", { className: "card form-card", onSubmit, key: `${keyPrefix}-change-details` },
    React.createElement("div", { className: "card-header" },
      React.createElement("div", null,
        React.createElement("p", { className: "eyebrow" }, "Change Details"),
        React.createElement("h2", null, title)
      )
    ),
    React.createElement("div", { className: "field-grid single-column-fields" },
      fields.map((field) => (
        renderDynamicField(field, formData[field.key], updateFormValue, !isEnabled)
      ))
    ),
    React.createElement("button", {
      className: "primary-button",
      type: "submit",
      disabled: loading || !isEnabled
    }, loading ? "Calculating..." : buttonLabel)
  );
}

function renderDynamicField(field, value, updateFormValue, disabled) {
  if (field.type === "screenCounts") {
    const counts = value || { Low: 0, Medium: 0, High: 0, "Very High": 0 };
    return React.createElement("fieldset", { key: field.key, className: "complexity-panel", disabled },
      React.createElement("legend", null, field.label),
      React.createElement("p", { className: "complexity-hint" }, `Enter the number of ${field.totalLabel === "Total services" ? "services" : "screens"} at each complexity.`),
      React.createElement("div", { className: "complexity-count-grid" }, ["Low", "Medium", "High", "Very High"].map(label =>
        fieldNumber(`screen-count-${label}`, label, counts[label], event => updateFormValue("screenCounts", { ...counts, [label]: Number(event.target.value) }), 1, disabled, 0))),
      Object.values(counts).some(count => !Number.isInteger(Number(count)) || Number(count) < 0)
        ? React.createElement("p", { className: "error-text", role: "alert" }, "Use whole numbers of zero or more for each complexity.")
        : Object.values(counts).every(count => Number(count) === 0)
          ? React.createElement("p", { className: "error-text", role: "alert" }, field.totalLabel === "Total services" ? "Enter at least one service." : "Enter at least one screen.") : null,
      React.createElement("div", { className: "complexity-total", "aria-live": "polite" },
        React.createElement("span", null, field.totalLabel || "Total React screens"),
        React.createElement("strong", null, Object.values(counts).reduce((sum, count) => sum + Number(count || 0), 0))));
  }
  if (field.type === "number") {
    return fieldNumber(
      field.key,
      field.label,
      value,
      (event) => updateFormValue(field.key, Number(event.target.value)),
      field.step ?? 1,
      disabled,
      field.min ?? 0
    );
  }

  return fieldSelect(
    field.key,
    field.label,
    value,
    (event) => updateFormValue(field.key, event.target.value),
    field.options,
    disabled
  );
}

function fieldText(label, value, onChange, disabled = false, required = true, placeholder = "Example: Customer Search Refresh") {
  return React.createElement("label", { className: "field", key: label },
    React.createElement("span", null, label),
    React.createElement("input", {
      type: "text",
      value,
      onChange,
      placeholder,
      required,
      disabled
    })
  );
}

function fieldTextarea(label, value, onChange, disabled = false, required = true, placeholder = "Example: Customer Search Refresh") {
  return React.createElement("label", { className: "field", key: label },
    React.createElement("span", null, label),
    React.createElement("textarea", {
      value,
      onChange,
      placeholder,
      required,
      disabled
    })
  );
}

function fieldReadOnly(label, value) {
  return React.createElement("label", { className: "field", key: label },
    React.createElement("span", null, label),
    React.createElement("input", {
      type: "text",
      value,
      readOnly: true,
      disabled: true
    })
  );
}

function fieldSelect(key, label, value, onChange, options, disabled = false) {
  return React.createElement("label", { className: "field", key },
    React.createElement("span", null, label),
    React.createElement("select", {
      value,
      onChange,
      disabled
    }, options.map((option) => (
      React.createElement("option", { key: option, value: option }, option)
    )))
  );
}

function fieldNumber(key, label, value, onChange, step = 1, disabled = false, min = 1) {
  return React.createElement("label", { className: "field", key },
    React.createElement("span", null, label),
    React.createElement("input", {
      type: "number",
      min: String(min),
      step: String(step),
      value,
      onChange,
      disabled
    })
  );
}

function renderAdditiveEstimate(estimate, estimateConfig) {
  const estimateLevel = estimate.estimateLevel;

  return React.createElement(React.Fragment, null,
    React.createElement("div", { className: "results-table" },
      React.createElement("div", { className: "results-row results-head service-results-row" },
        React.createElement("span", null, "Factor"),
        React.createElement("span", null, "Selection"),
        React.createElement("span", null, "Adjustment (PD)")
      ),
      React.createElement("div", { className: "results-row service-results-row" },
        React.createElement("span", null, `Base ${estimateLevel}`),
        React.createElement("span", null, "Starting Point"),
        React.createElement("span", null, formatPersonDays(estimateConfig.baseRomPersonDays))
      ),
      estimate.factors.map((factor) => (
        React.createElement("div", { className: "results-row service-results-row", key: factor.key },
          React.createElement("span", null, factor.label),
          React.createElement("span", null, factor.selection),
          React.createElement("span", null, formatSignedPersonDays(factor.adjustment))
        )
      ))
    ),
    renderEstimateTotalsGrid(estimate, estimateConfig)
  );
}

function renderMultiplierEstimate(estimate, estimateConfig) {
  const estimateLevel = estimate.estimateLevel;

  return React.createElement(React.Fragment, null,
    React.createElement("div", { className: "results-table" },
      React.createElement("div", { className: "results-row results-head service-results-row" },
        React.createElement("span", null, "Factor"),
        React.createElement("span", null, "Selection"),
        React.createElement("span", null, "Impact")
      ),
      React.createElement("div", { className: "results-row service-results-row" },
        React.createElement("span", null, `Base ${estimateLevel}`),
        React.createElement("span", null, "Starting Point"),
        React.createElement("span", null, formatPersonDays(estimateConfig.baseRomPersonDays))
      ),
      estimate.factors.map((factor) => (
        React.createElement("div", { className: "results-row service-results-row", key: factor.key },
          React.createElement("span", null, factor.label),
          React.createElement("span", null, factor.selection),
          React.createElement("span", null, factor.type === "multiplier" ? `x${factor.multiplier}` : formatSignedPersonDays(factor.adjustment))
        )
      ))
    ),
    React.createElement("div", { className: "results-meta" },
      React.createElement("p", null, `Additive Subtotal Before Platform Multiplier: ${formatPersonDays(estimate.additiveSubtotal)}`)
    ),
    renderEstimateTotalsGrid(estimate, estimateConfig)
  );
}

function renderReactWorkbookLevel1Estimate(estimate, estimateConfig) {
  const estimateLevel = estimate.estimateLevel;

  return React.createElement(React.Fragment, null,
    React.createElement("div", { className: "results-table" },
      React.createElement("div", { className: "results-row results-head service-results-row" },
        React.createElement("span", null, "Component"),
        React.createElement("span", null, "Without Innovation"),
        React.createElement("span", null, "With Innovation")
      ),
      estimate.screenBreakdown.map((item) => (
        React.createElement("div", { className: "results-row service-results-row", key: item.key },
          React.createElement("span", null, `${item.label} (${formatCount(item.count)} x ${formatPersonDays(item.daysPerItem)})`),
          React.createElement("span", null, formatPersonDays(item.totalWithoutInnovation)),
          React.createElement("span", null, formatPersonDays(item.totalWithInnovation))
        )
      )),
      React.createElement("div", { className: "results-row service-results-row" },
        React.createElement("span", null, "React Web Development Subtotal"),
        React.createElement("span", null, formatPersonDays(estimate.developmentWithoutInnovation)),
        React.createElement("span", null, formatPersonDays(estimate.developmentWithInnovation))
      ),
      React.createElement("div", { className: "results-row service-results-row" },
        React.createElement("span", null, "One-Time Activities"),
        React.createElement("span", null, formatPersonDays(estimate.oneTimeTotal)),
        React.createElement("span", null, formatPersonDays(estimate.oneTimeTotal))
      ),
      React.createElement("div", { className: "results-row service-results-row" },
        React.createElement("span", null, "Testing And RTL"),
        React.createElement("span", null, formatPersonDays(estimate.testingTotalWithoutInnovation)),
        React.createElement("span", null, formatPersonDays(estimate.testingTotalWithInnovation))
      ),
      React.createElement("div", { className: "results-row service-results-row" },
        React.createElement("span", null, "Others In Sprint"),
        React.createElement("span", null, formatPersonDays(estimate.othersInSprintWithoutInnovation)),
        React.createElement("span", null, formatPersonDays(estimate.othersInSprintWithInnovation))
      ),
      React.createElement("div", { className: "results-row service-results-row" },
        React.createElement("span", null, "Others Out Of Sprint"),
        React.createElement("span", null, formatPersonDays(estimate.othersOutOfSprintTotal)),
        React.createElement("span", null, formatPersonDays(estimate.othersOutOfSprintTotal))
      )
    ),
    React.createElement("div", { className: "results-meta" },
      React.createElement("p", null, `${estimateLevel} Range = Total -${getLowerRangePercent(estimateConfig)}% / +${getUpperRangePercent(estimateConfig)}%`),
      React.createElement("p", null, `Without Innovation ${estimateLevel} Range: ${formatPersonDays(estimate.rangeMin)} to ${formatPersonDays(estimate.rangeMax)}`),
      React.createElement("p", null, `With Innovation ${estimateLevel} Range: ${formatPersonDays(estimate.innovationRangeMin)} to ${formatPersonDays(estimate.innovationRangeMax)}`),
      React.createElement("p", null, `Number of Sprints = ${formatSprintNumber(estimate.sprintRangeMin)} to ${formatSprintNumber(estimate.sprintRangeMax)} without innovation, ${formatSprintNumber(estimate.innovationSprintRangeMin)} to ${formatSprintNumber(estimate.innovationSprintRangeMax)} with innovation`)
    ),
    React.createElement("div", { className: "totals-grid" },
      totalCard(`${estimateLevel} Total`, formatPersonDays(estimate.totalPersonDays)),
      totalCard(`${estimateLevel} With Innovation`, formatPersonDays(estimate.totalPersonDaysWithInnovation)),
      totalCard(getDurationTotalLabel(estimate), formatDurationTotalValue(estimate)),
      renderSprintTotalCard(estimate)
    )
  );
}

function totalCard(label, value) {
  return React.createElement("div", { key: label },
    React.createElement("span", null, label),
    React.createElement("strong", null, value)
  );
}

function getDurationTotalLabel(estimate) {
  return ["Level 0", "Level 1", "Level 2"].includes(estimate.estimateLevel)
    ? "Duration"
    : "Number Of Sprints";
}

function renderEstimateTotalsGrid(estimate, estimateConfig) {
  if (getDurationTotalLabel(estimate) !== "Duration") {
    return React.createElement("div", { className: "totals-grid" },
      totalCard(`${estimate.estimateLevel} Total`, formatPersonDays(estimate.totalPersonDays)),
      totalCard(`${estimate.estimateLevel} Range`, `${formatPersonDays(estimate.rangeMin)} - ${formatPersonDays(estimate.rangeMax)}`),
      totalCard("Number Of Sprints", `${formatSprintNumber(estimate.sprintRangeMin)} - ${formatSprintNumber(estimate.sprintRangeMax)}`)
    );
  }

  return React.createElement(React.Fragment, null,
    React.createElement("div", { className: "totals-grid" },
      totalCard(`${estimate.estimateLevel} Total`, formatPersonDays(estimate.totalPersonDays)),
      estimate.estimateLevel !== "Level 0" ? totalCard("Duration", formatPointDurationValue(estimate)) : null,
      estimate.estimateLevel !== "Level 0" ? totalCard("Number Of Sprints", formatPointSprintValue(estimate)) : null
    ),
    React.createElement("div", { className: "range-formula" },
      `${estimate.estimateLevel} Range = Total -${getLowerRangePercent(estimateConfig)}% / +${getUpperRangePercent(estimateConfig)}%`
    ),
    React.createElement("div", { className: "totals-grid range-totals-grid" },
      totalCard(`${estimate.estimateLevel} Range`, `${formatPersonDays(estimate.rangeMin)} - ${formatPersonDays(estimate.rangeMax)}`),
      estimate.estimateLevel !== "Level 0" ? totalCard("Duration Range", formatRangeDurationValue(estimate)) : null,
      estimate.estimateLevel !== "Level 0" ? totalCard("Number Of Sprints Range", formatRangeSprintValue(estimate)) : null
    )
  );
}

function formatPointDurationNumber(estimate) {
  return formatSprintNumber(getPointDurationValue(estimate));
}

function formatPointDurationValue(estimate) {
  return `${formatPointDurationNumber(estimate)} Days`;
}

function getPointDurationValue(estimate) {
  return estimate.totalPersonDays / estimate.numberOfEngineers;
}

function getPointSprintValue(estimate) {
  return getPointDurationValue(estimate) / 10;
}

function formatPointSprintValue(estimate) {
  return formatSprintNumber(getPointSprintValue(estimate));
}

function formatRangeDurationNumbers(estimate) {
  return `${formatSprintNumber(estimate.sprintRangeMin)} to ${formatSprintNumber(estimate.sprintRangeMax)}`;
}

function formatRangeDurationValue(estimate) {
  return `${formatRangeDurationNumbers(estimate)} Days`;
}

function formatRangeSprintValue(estimate) {
  return `${formatSprintNumber(estimate.sprintRangeMin / 10)} - ${formatSprintNumber(estimate.sprintRangeMax / 10)}`;
}

function formatDurationTotalValue(estimate) {
  return getDurationTotalLabel(estimate) === "Duration"
    ? formatPointDurationValue(estimate)
    : `${formatSprintNumber(estimate.sprintRangeMin)} - ${formatSprintNumber(estimate.sprintRangeMax)}`;
}

function renderSprintTotalCard(estimate) {
  return getDurationTotalLabel(estimate) === "Duration"
    ? totalCard("Number Of Sprints", formatPointSprintValue(estimate))
    : null;
}

function buildEstimateFields(estimateConfig) {
  if (estimateConfig.inputs) {
    return estimateConfig.inputs;
  }

  return Object.entries(estimateConfig.factors).map(([key, factorConfig]) => ({
    key,
    label: factorConfig.label,
    type: factorConfig.inputType ?? "select",
    min: factorConfig.min,
    step: factorConfig.step,
    options: Object.keys(factorConfig.options)
  }));
}

function getServiceFormDataForEstimate(formValues, workBreakdownItems) {
  return {
    ...formValues,
    impactedServices: getImpactedServicesSelection(workBreakdownItems.length)
  };
}

function getImpactedServicesSelection(itemCount) {
  if (itemCount >= 6) {
    return "6+";
  }

  if (itemCount >= 3) {
    return "3-5";
  }

  return "1-2";
}

function getAreaComplexityCounts(form, area) {
  return getReactScreenCounts({ ...form, reactScreens: form[area === "native" ? "nativeScreens" : "impactedServices"] ?? (area === "native" ? 3 : 1), screenComplexity: area === "service" ? form.testingComplexity || "Low" : form.screenComplexity });
}
function getAreaComplexitySummary(form, config) {
  const counts = getAreaComplexityCounts(form, config.complexityCountsArea);
  const entries = Object.entries(config.screenComplexityAdjustments);
  if (entries.some(([key]) => !Number.isInteger(Number(counts[key])) || Number(counts[key]) < 0)) throw new Error("Enter a non-negative whole number for each complexity.");
  const total = entries.reduce((sum, [key]) => sum + Number(counts[key]), 0);
  if (!total) throw new Error("Enter at least one screen or service.");
  return { total, factor: { key: "complexityCounts", label: config.complexityCountsArea === "service" ? "Service Complexity" : "Screen Complexity", selection: entries.map(([key]) => key + ": " + counts[key]).join(", "), type: "additive", multiplier: 1, adjustment: entries.reduce((sum, [key, value]) => sum + Number(counts[key]) * value, 0) / total } };
}

function calculateEstimate(type, formValues, estimateConfig, estimateLevel, sharedChangeName = "") {
  if (estimateConfig.calculatorType === "reactWorkbookL1") {
    return calculateReactWorkbookLevel1Estimate(type, formValues, estimateConfig, estimateLevel, sharedChangeName);
  }

  if (["nativeLevel0Calibrated", "nativeScreenCountCalibrated"].includes(estimateConfig.calculatorType)) {
    return calculateNativeLevel0CalibratedEstimate(type, formValues, estimateConfig, estimateLevel, sharedChangeName);
  }

  if (["reactLevel0Calibrated", "reactScreenCountCalibrated"].includes(estimateConfig.calculatorType)) {
    return calculateReactLevel0CalibratedEstimate(type, formValues, estimateConfig, estimateLevel, sharedChangeName);
  }

  const complexitySummary = estimateConfig.complexityCountsArea === "service" ? getAreaComplexitySummary(formValues, estimateConfig) : null;
  if (complexitySummary) formValues = { ...formValues, impactedServices: complexitySummary.total };
  const factors = Object.entries(estimateConfig.factors).map(([key, factorConfig]) => {
    const rawSelection = formValues[key] ?? estimateConfig.defaults[key];
    const selection = resolveFactorSelection(rawSelection, factorConfig);
    const value = factorConfig.options[selection];

    if (value === undefined) {
      throw new Error(`No estimate factor configured for ${factorConfig.label}: ${selection}`);
    }

    return {
      key,
      label: factorConfig.label,
      selection: factorConfig.selectionResolver === "serviceCountBand"
        ? `${Math.max(1, Number(rawSelection) || 1)} service${Number(rawSelection) === 1 ? "" : "s"} (${selection})`
        : selection,
      type: factorConfig.type ?? "additive",
      adjustment: (factorConfig.type ?? "additive") === "additive" ? value : 0,
      multiplier: factorConfig.type === "multiplier" ? value : 1
    };
  });

  if (complexitySummary) factors.push(complexitySummary.factor);
  const additiveSubtotal = estimateConfig.baseRomPersonDays +
    factors.reduce((sum, factor) => sum + factor.adjustment, 0);
  const totalMultiplier = factors.reduce((product, factor) => product * factor.multiplier, 1);
  const totalPersonDays = round(additiveSubtotal * totalMultiplier);
  const lowerDelta = round(totalPersonDays * (getLowerRangePercent(estimateConfig) / 100));
  const upperDelta = round(totalPersonDays * (getUpperRangePercent(estimateConfig) / 100));
  const numberOfEngineers = Math.max(
    estimateConfig.deliveryPlanning.minNumberOfEngineers,
    Number(formValues.numberOfEngineers) || estimateConfig.deliveryPlanning.defaultNumberOfEngineers
  );
  const rangeMin = Math.max(0, totalPersonDays - lowerDelta);
  const rangeMax = totalPersonDays + upperDelta;

  return {
    type,
    calculatorType: estimateConfig.calculatorType ?? "standard",
    changeName: sharedChangeName || formValues.changeName || `${getEstimateTypeLabel(type)} ${estimateLevel}`,
    estimateLevel,
    factors,
    additiveSubtotal,
    numberOfEngineers,
    sprintRangeMin: roundUpToOneDecimal(rangeMin / numberOfEngineers),
    sprintRangeMax: roundUpToOneDecimal(rangeMax / numberOfEngineers),
    totalPersonDays,
    rangeMin,
    rangeMax
  };
}

function resolveFactorSelection(selection, factorConfig) {
  if (factorConfig.selectionResolver === "serviceCountBand") {
    return getImpactedServicesSelection(Math.max(1, Number(selection) || 1));
  }

  return selection;
}

function calculateNativeLevel0CalibratedEstimate(type, formValues, estimateConfig, estimateLevel, sharedChangeName = "") {
  const complexitySummary = estimateConfig.complexityCountsArea ? getAreaComplexitySummary(formValues, estimateConfig) : null;
  const screenCount = complexitySummary ? complexitySummary.total : Math.max(1, Number(formValues.nativeScreens) || Number(estimateConfig.defaults.nativeScreens) || 1);
  const screenAdjustment = calculateScreenCountEffort(screenCount, estimateConfig.screenCountEffort);
  const configuredFactors = Object.entries(estimateConfig.factors).map(([key, factorConfig]) => {
    const selection = formValues[key] ?? estimateConfig.defaults[key];
    const value = factorConfig.options[selection];

    if (value === undefined) {
      throw new Error(`No estimate factor configured for ${factorConfig.label}: ${selection}`);
    }

    return {
      key,
      label: factorConfig.label,
      selection,
      type: factorConfig.type ?? "additive",
      adjustment: (factorConfig.type ?? "additive") === "additive" ? value : 0,
      multiplier: factorConfig.type === "multiplier" ? value : 1
    };
  });
  const factors = [
    {
      key: "nativeScreens",
      label: estimateConfig.screenCountEffort.label,
      selection: `${screenCount} screen${screenCount === 1 ? "" : "s"}`,
      type: "additive",
      adjustment: screenAdjustment,
      multiplier: 1
    },
    ...(complexitySummary ? [complexitySummary.factor] : []),
    ...configuredFactors
  ];
  const additiveSubtotal = estimateConfig.baseRomPersonDays +
    factors.reduce((sum, factor) => sum + factor.adjustment, 0);
  const totalMultiplier = factors.reduce((product, factor) => product * factor.multiplier, 1);
  const totalPersonDays = round(additiveSubtotal * totalMultiplier);
  const lowerDelta = round(totalPersonDays * (getLowerRangePercent(estimateConfig) / 100));
  const upperDelta = round(totalPersonDays * (getUpperRangePercent(estimateConfig) / 100));
  const numberOfEngineers = Math.max(
    estimateConfig.deliveryPlanning.minNumberOfEngineers,
    Number(formValues.numberOfEngineers) || estimateConfig.deliveryPlanning.defaultNumberOfEngineers
  );
  const rangeMin = Math.max(0, totalPersonDays - lowerDelta);
  const rangeMax = totalPersonDays + upperDelta;

  return {
    type,
    calculatorType: estimateConfig.calculatorType,
    changeName: sharedChangeName || formValues.changeName || `${getEstimateTypeLabel(type)} ${estimateLevel}`,
    estimateLevel,
    factors,
    additiveSubtotal,
    numberOfEngineers,
    sprintRangeMin: roundUpToOneDecimal(rangeMin / numberOfEngineers),
    sprintRangeMax: roundUpToOneDecimal(rangeMax / numberOfEngineers),
    totalPersonDays,
    rangeMin,
    rangeMax
  };
}

function getReactScreenCounts(formValues) {
  if (formValues.screenCounts) return formValues.screenCounts;
  const category = ["Very High", "High", "Medium", "Low"].find(label => String(formValues.screenComplexity || "Low").startsWith(label)) || "Low";
  const legacyCount = Number(formValues.reactScreens);
  return Object.fromEntries(["Low", "Medium", "High", "Very High"].map(label => [label, label === category ? (Number.isFinite(legacyCount) ? legacyCount : 4) : 0]));
}

function calculateReactLevel0CalibratedEstimate(type, formValues, estimateConfig, estimateLevel, sharedChangeName = "") {
  const screenCounts = getReactScreenCounts(formValues);
  const complexities = Object.entries(estimateConfig.screenComplexityAdjustments);
  if (complexities.some(([label]) => !Number.isInteger(Number(screenCounts[label])) || Number(screenCounts[label]) < 0)) {
    throw new Error("Enter a non-negative whole number for each screen complexity.");
  }
  const screenCount = complexities.reduce((sum, [label]) => sum + Number(screenCounts[label]), 0);
  if (screenCount === 0) throw new Error("Enter at least one React screen across the complexity counts.");
  const complexityAdjustment = complexities.reduce((sum, [label, adjustment]) => sum + Number(screenCounts[label]) * adjustment, 0) / screenCount;
  const screenAdjustment = calculateScreenCountEffort(screenCount, estimateConfig.screenCountEffort);
  const configuredFactors = Object.entries(estimateConfig.factors).map(([key, factorConfig]) => {
    const selection = formValues[key] ?? estimateConfig.defaults[key];
    const value = factorConfig.options[selection];

    if (value === undefined) {
      throw new Error(`No estimate factor configured for ${factorConfig.label}: ${selection}`);
    }

    return {
      key,
      label: factorConfig.label,
      selection,
      type: factorConfig.type ?? "additive",
      adjustment: (factorConfig.type ?? "additive") === "additive" ? value : 0,
      multiplier: factorConfig.type === "multiplier" ? value : 1
    };
  });
  const factors = [
    {
      key: "reactScreens",
      label: estimateConfig.screenCountEffort.label,
      selection: `${screenCount} screen${screenCount === 1 ? "" : "s"}`,
      type: "additive",
      adjustment: screenAdjustment,
      multiplier: 1
    },
    { key: "screenComplexity", label: "Screen Complexity", selection: complexities.map(([label]) => `${label}: ${screenCounts[label]}`).join(", "), type: "additive", adjustment: complexityAdjustment, multiplier: 1 },
    ...configuredFactors
  ];
  const additiveSubtotal = estimateConfig.baseRomPersonDays +
    factors.reduce((sum, factor) => sum + factor.adjustment, 0);
  const totalMultiplier = factors.reduce((product, factor) => product * factor.multiplier, 1);
  const totalPersonDays = round(additiveSubtotal * totalMultiplier);
  const lowerDelta = round(totalPersonDays * (getLowerRangePercent(estimateConfig) / 100));
  const upperDelta = round(totalPersonDays * (getUpperRangePercent(estimateConfig) / 100));
  const numberOfEngineers = Math.max(
    estimateConfig.deliveryPlanning.minNumberOfEngineers,
    Number(formValues.numberOfEngineers) || estimateConfig.deliveryPlanning.defaultNumberOfEngineers
  );
  const rangeMin = Math.max(0, totalPersonDays - lowerDelta);
  const rangeMax = totalPersonDays + upperDelta;

  return {
    type,
    calculatorType: estimateConfig.calculatorType,
    changeName: sharedChangeName || formValues.changeName || `${getEstimateTypeLabel(type)} ${estimateLevel}`,
    estimateLevel,
    factors,
    additiveSubtotal,
    numberOfEngineers,
    sprintRangeMin: roundUpToOneDecimal(rangeMin / numberOfEngineers),
    sprintRangeMax: roundUpToOneDecimal(rangeMax / numberOfEngineers),
    totalPersonDays,
    rangeMin,
    rangeMax
  };
}

function calculateScreenCountEffort(screenCount, screenCountEffort) {
  const includedScreens = Number(screenCountEffort.includedScreens) || 0;

  return screenCountEffort.bands.reduce((total, band) => {
    const from = Number(band.from);
    const to = band.to === undefined ? screenCount : Math.min(Number(band.to), screenCount);

    if (screenCount < from || to < from) {
      return total;
    }

    const bandScreenCount = Math.max(0, to - Math.max(from, includedScreens + 1) + 1);
    return total + (bandScreenCount * Number(band.daysPerScreen));
  }, 0);
}

function calculateReactWorkbookLevel1Estimate(type, formValues, estimateConfig, estimateLevel, sharedChangeName = "") {
  const numberOfEngineers = Math.max(
    estimateConfig.deliveryPlanning.minNumberOfEngineers,
    Number(formValues.numberOfEngineers) || estimateConfig.deliveryPlanning.defaultNumberOfEngineers
  );
  const screenBreakdown = Object.entries(estimateConfig.effortScale).map(([key, effortConfig]) => {
    const count = Math.max(0, Number(formValues[key]) || 0);
    const totalWithoutInnovation = round(count * effortConfig.daysPerItem);
    const totalWithInnovation = round(totalWithoutInnovation * (1 - (estimateConfig.developmentInnovationReductionPercent / 100)));

    return {
      key,
      label: effortConfig.label,
      count,
      daysPerItem: effortConfig.daysPerItem,
      totalWithoutInnovation,
      totalWithInnovation
    };
  });
  const developmentWithoutInnovation = round(screenBreakdown.reduce((sum, item) => sum + item.totalWithoutInnovation, 0));
  const developmentWithInnovation = round(screenBreakdown.reduce((sum, item) => sum + item.totalWithInnovation, 0));
  const oneTimeTotal = round(sumPersonDays(estimateConfig.oneTimeActivities));
  const testingTotalWithoutInnovation = round(sumPercentageEffort(estimateConfig.testingPercentages, developmentWithoutInnovation));
  const testingTotalWithInnovation = round(testingTotalWithoutInnovation * (1 - (estimateConfig.testingInnovationReductionPercent / 100)));
  const othersInSprintBreakdown = estimateConfig.othersInSprintPercentages.map((item) => {
    const withoutInnovation = round(developmentWithoutInnovation * (item.percent / 100));
    const withInnovation = round(withoutInnovation * (1 - ((item.innovationReductionPercent ?? 0) / 100)));

    return {
      label: item.label,
      percent: item.percent,
      withoutInnovation,
      withInnovation
    };
  });
  const othersInSprintWithoutInnovation = round(othersInSprintBreakdown.reduce((sum, item) => sum + item.withoutInnovation, 0));
  const othersInSprintWithInnovation = round(othersInSprintBreakdown.reduce((sum, item) => sum + item.withInnovation, 0));
  const othersOutOfSprintTotal = round(sumPercentageEffort(estimateConfig.othersOutOfSprintPercentages, developmentWithoutInnovation));
  const totalPersonDays = round(
    developmentWithoutInnovation +
    oneTimeTotal +
    testingTotalWithoutInnovation +
    othersInSprintWithoutInnovation +
    othersOutOfSprintTotal
  );
  const totalPersonDaysWithInnovation = round(
    developmentWithInnovation +
    oneTimeTotal +
    testingTotalWithInnovation +
    othersInSprintWithInnovation +
    othersOutOfSprintTotal
  );
  const lowerDelta = round(totalPersonDays * (getLowerRangePercent(estimateConfig) / 100));
  const upperDelta = round(totalPersonDays * (getUpperRangePercent(estimateConfig) / 100));
  const innovationLowerDelta = round(totalPersonDaysWithInnovation * (getLowerRangePercent(estimateConfig) / 100));
  const innovationUpperDelta = round(totalPersonDaysWithInnovation * (getUpperRangePercent(estimateConfig) / 100));
  const rangeMin = Math.max(0, totalPersonDays - lowerDelta);
  const rangeMax = totalPersonDays + upperDelta;
  const innovationRangeMin = Math.max(0, totalPersonDaysWithInnovation - innovationLowerDelta);
  const innovationRangeMax = totalPersonDaysWithInnovation + innovationUpperDelta;

  return {
    type,
    calculatorType: "reactWorkbookL1",
    changeName: sharedChangeName || `${getEstimateTypeLabel(type)} ${estimateLevel}`,
    estimateLevel,
    numberOfEngineers,
    screenBreakdown,
    oneTimeTotal,
    developmentWithoutInnovation,
    developmentWithInnovation,
    testingTotalWithoutInnovation,
    testingTotalWithInnovation,
    othersInSprintBreakdown,
    othersInSprintWithoutInnovation,
    othersInSprintWithInnovation,
    othersOutOfSprintTotal,
    totalPersonDays,
    totalPersonDaysWithInnovation,
    rangeMin,
    rangeMax,
    innovationRangeMin,
    innovationRangeMax,
    sprintRangeMin: roundUpToOneDecimal(rangeMin / numberOfEngineers),
    sprintRangeMax: roundUpToOneDecimal(rangeMax / numberOfEngineers),
    innovationSprintRangeMin: roundUpToOneDecimal(innovationRangeMin / numberOfEngineers),
    innovationSprintRangeMax: roundUpToOneDecimal(innovationRangeMax / numberOfEngineers)
  };
}

function sumPersonDays(items) {
  return items.reduce((sum, item) => sum + (item.personDays ?? 0), 0);
}

function sumPercentageEffort(items, baseValue) {
  return items.reduce((sum, item) => sum + (baseValue * ((item.percent ?? 0) / 100)), 0);
}

function getWorkBreakdownEffort(complexity) {
  return workBreakdownComplexityEffort[complexity] ?? 0;
}

function getWorkBreakdownItemEffort(item) {
  if (typeof item?.effort === "number") {
    return item.effort;
  }

  return getWorkBreakdownEffort(item?.complexity);
}

function getEstimateTypeLabel(type) {
  if (type === "service") {
    return "Service Change";
  }

  if (type === "native") {
    return "Native Change";
  }

  return "React Change";
}

function getLowerRangePercent(estimateConfig) {
  return estimateConfig.lowerRangePercent ?? estimateConfig.confidenceBandPercent;
}

function getUpperRangePercent(estimateConfig) {
  return estimateConfig.upperRangePercent ?? estimateConfig.confidenceBandPercent;
}

function round(value) {
  return Math.round(value * 100) / 100;
}

function roundUpToOneDecimal(value) {
  return Math.ceil(value * 10) / 10;
}

function formatPersonDays(value) {
  return new Intl.NumberFormat("en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value) + " PD";
}

function formatSignedPersonDays(value) {
  const prefix = value > 0 ? "+" : "";
  return prefix + formatPersonDays(value);
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-GB", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  }).format(value);
}

function formatSprintNumber(value) {
  return new Intl.NumberFormat("en-GB", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  }).format(value);
}

function formatCount(value) {
  return new Intl.NumberFormat("en-GB", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
}

createRoot(document.getElementById("root")).render(React.createElement(App));

function CreateFeatureDialog({ features, onCancel, onCreate }) {
  const [draft, setDraft] = useState({ name: "", reference: "", link: "", notes: "" });
  const [error, setError] = useState("");
  return React.createElement("div", { className: "modal-backdrop", onKeyDown: event => { if (event.key === "Escape") onCancel(); if (event.key === "Tab") { const nodes = [...event.currentTarget.querySelectorAll("input, textarea, button")]; const first = nodes[0], last = nodes[nodes.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } } } },
    React.createElement("form", { className: "feature-create-dialog", role: "dialog", "aria-modal": "true", "aria-label": "Create New Feature", onSubmit: event => {
      event.preventDefault();
      const feature = Object.fromEntries(Object.entries(draft).map(([key,value]) => [key,value.trim()]));
      if (!feature.name || !feature.reference) { setError("Enter a feature name and reference."); return; }
      if (features.some(item => item.reference.toLowerCase() === feature.reference.toLowerCase())) { setError("This reference already exists. Choose it from the feature dropdown."); return; }
      onCreate(feature);
    } }, React.createElement("h2", null, "Create New Feature"),
    React.createElement("p", null, "Add feature details. The feature is retained when you save the estimate."),
    [ ["name","Feature Name"], ["reference","Feature Reference"], ["link","Feature Link"], ["notes","Feature Notes"] ].map(([key,label]) => React.createElement("label", { className: "field", key }, React.createElement("span", null, label), React.createElement(key === "notes" ? "textarea" : "input", { value: draft[key], autoFocus: key === "name", required: key === "name" || key === "reference", type: key === "link" ? "url" : "text", onChange: event => setDraft(current => ({ ...current, [key]: event.target.value })) }))),
    error ? React.createElement("p", { role: "alert", className: "error-text" }, error) : null,
    React.createElement("div", { className: "feature-dialog-actions" }, React.createElement("button", { type: "button", className: "secondary-button", onClick: onCancel }, "Cancel"), React.createElement("button", { type: "submit", className: "primary-button" }, "Create Feature"))));
}
function buildLevelZeroRows(entries) {
  return entries.map(([area, form, config, result]) => {
    let current = null;
    try { if (config) current = calculateEstimate(area, form, config, "Level 0"); } catch {}
    const stale = !result || result.estimateLevel !== "Level 0" || !current || current.totalPersonDays !== result.totalPersonDays || current.numberOfEngineers !== result.numberOfEngineers || JSON.stringify(current.factors) !== JSON.stringify(result.factors);
    return { area, config, result, stale };
  });
}
function LevelZeroTechnologyInputs({ selected, cards, onCalculate, error }) {
  const [active, setActive] = useState("service");
  const areas = [["service", "Services", "Service Changes"], ["react", "React", "React Change"], ["native", "Native", "Native Change"]].filter(([, , key]) => selected[key]);
  const current = areas.some(([area]) => area === active) ? active : areas[0]?.[0];
  return React.createElement("section", { className: "l0-input-workspace", "aria-label": "Technology inputs" },
    React.createElement("div", { className: "l0-step-heading" }, React.createElement("h2", null, "2. Size the selected technologies"),
      React.createElement("p", null, areas.length > 1 ? "Work through each technology. Your inputs are retained when you switch. Calculate once to update the complete breakdown." : "Only the selected technology needs to be filled in.")),
    areas.length ? React.createElement(React.Fragment, null,
      React.createElement("div", { className: "l0-input-navigation", role: "group", "aria-label": "Choose technology inputs" }, areas.map(([area, label]) => React.createElement("button", { type: "button", key: area, "aria-pressed": current === area, className: `secondary-button${current === area ? " active" : ""}`, onClick: () => setActive(area) }, label))),
      React.createElement("div", { className: "l0-selected-inputs", key: current }, cards[current]),
      error ? React.createElement("p", { role: "alert", className: "error-text" }, error) : null,
      React.createElement("button", { type: "button", className: "primary-button l0-calculate-all", onClick: onCalculate }, areas.length > 1 ? "Calculate all selected technologies" : `Calculate ${areas[0][1]} estimate`)
    ) : React.createElement("p", { className: "card l0-empty-selection" }, "Choose Services, React or Native in step 1 to start sizing your change.")
  );
}
function LevelZeroOverview({ entries, changeName, dirty, saved, onSave, onSaveNew, onCalculate }) {
  const rows = buildLevelZeroRows(entries);
  const combined = combineTechnologyEffort(rows);
  const ready = Boolean(changeName?.trim()) && Boolean(combined);
  const labels = { service: "Services", native: "Native", react: "React" };
  return React.createElement("aside", { className: "l0-live-overview", "aria-label": "Estimate overview" },
    React.createElement("div", { className: "overview-heading" }, React.createElement("strong", null, "3. Review effort"), React.createElement("span", { role: "status" }, dirty ? "Unsaved changes" : saved ? "Saved" : "Not saved")),
    React.createElement("p", { className: "l0-summary-hint" }, "Per-technology effort for specialist teams; combined effort for a full-stack team."),
    React.createElement("div", { className: "l0-combined-total", "aria-live": "polite" },
      React.createElement("span", null, "Combined effort · all selected technologies"),
      React.createElement("strong", null, combined ? formatPersonDays(combined.totalPersonDays) : "Awaiting calculation"),
      React.createElement("small", null, combined ? `Combined range ${formatPersonDays(combined.rangeMin)} – ${formatPersonDays(combined.rangeMax)}` : "Calculate every selected technology to see the complete total.")
    ),
    rows.length ? React.createElement("div", { className: "l0-breakdown-wrap" }, React.createElement("table", { className: "l0-breakdown" },
      React.createElement("caption", null, "Technology effort breakdown"),
      React.createElement("thead", null, React.createElement("tr", null, ["Technology", "Effort", "Range"].map(label => React.createElement("th", { key: label, scope: "col" }, label)))),
      React.createElement("tbody", null, rows.map(({ area, result, stale }) => React.createElement("tr", { key: area },
        React.createElement("th", { scope: "row" }, labels[area]),
        React.createElement("td", null, !stale ? formatPersonDays(result.totalPersonDays) : result ? "Recalculate" : "Not calculated"),
        React.createElement("td", null, !stale ? `${formatPersonDays(result.rangeMin)} – ${formatPersonDays(result.rangeMax)}` : "—")
      ))),
      combined ? React.createElement("tfoot", null, React.createElement("tr", null, React.createElement("th", { scope: "row" }, "Combined"), React.createElement("td", null, formatPersonDays(combined.totalPersonDays)), React.createElement("td", null, `${formatPersonDays(combined.rangeMin)} – ${formatPersonDays(combined.rangeMax)}`))) : null
    )) : React.createElement("p", null, "Select at least one technology to begin."),
    combined ? React.createElement("p", { className: "l0-summary-hint" }, "Combined effort and range are sums of the selected technologies. Shared activities should be counted once. Effort is not elapsed time; do not add team capacities when the same people cover several technologies.") : null,
    rows.map(({ area, result, stale, config }) => result && !stale ? React.createElement("details", { key: area }, React.createElement("summary", null, `How ${labels[area]} effort is calculated`), React.createElement("p", null, "Base effort: " + config.baseRomPersonDays + " PD"),
      (result.factors || []).map(factor => React.createElement("p", { key: factor.key }, factor.label + ": " + factor.selection + " · " + (factor.type === "multiplier" ? "×" + factor.multiplier : formatPersonDays(factor.adjustment))))) : null),
    rows.length ? React.createElement("button", { type: "button", className: "secondary-button", onClick: onCalculate }, "Calculate selected technologies") : null,
    !changeName?.trim() ? React.createElement("p", { className: "error-text" }, "Enter a Change Name before saving.") : null,
    React.createElement("div", { className: "feature-dialog-actions" }, React.createElement("button", { type: "button", className: "primary-button", disabled: !ready, onClick: onSave }, saved ? "Update Estimate" : "Save Estimate"), saved ? React.createElement("button", { type: "button", className: "secondary-button", disabled: !ready, onClick: onSaveNew }, "Save as New") : null));
}

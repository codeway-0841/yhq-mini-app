import {
  FunctionCurveWidget,
  DerivativeTangentWidget,
  IntegralRiemannWidget,
  UnitCircleTrigWidget,
  PolarPlaneWidget,
  ComplexPlaneWidget,
  GeometryTransformWidget,
  AnalogCircuitWidget,
  MechanicsLabWidget,
  SpacetimeDiagramWidget,
  QuantumCircuitWidget,
  HashChainWidget,
  ShapeRearrangeWidget,
  PythonTracerWidget,
  PixelPusherWidget,
  RobotGridWidget,
  AlgorithmStepWidget,
  RegressionFitterWidget,
  ClusterCanvasWidget,
  NeuralNetWidget,
  HistogramBoxWidget,
  ProbabilityTreeWidget,
  TruthTableWidget,
  SteppableExplanationWidget,
  ScratchpadCanvasWidget,
  simulateQubitProbOne,
  simulateRobotPath,
  computeRegressionMse,
  evaluatePerceptron,
  type FunctionCurveStepSpec,
  type FunctionCurveValue,
  type DerivativeTangentStepSpec,
  type IntegralRiemannStepSpec,
  type UnitCircleTrigStepSpec,
  type PolarPlaneStepSpec,
  type PolarPlaneValue,
  type ComplexPlaneStepSpec,
  type ComplexPlaneValue,
  type GeometryTransformStepSpec,
  type TransformPoint,
  type AnalogCircuitStepSpec,
  type MechanicsLabStepSpec,
  type SpacetimeDiagramStepSpec,
  type QuantumCircuitStepSpec,
  type QuantumGate,
  type HashChainStepSpec,
  type ShapeRearrangeStepSpec,
  type ShapeRearrangeValue,
  type PythonTracerStepSpec,
  type PixelPusherStepSpec,
  type PixelFilterId,
  type RobotGridStepSpec,
  type RobotDir,
  type AlgorithmStepSpec,
  type RegressionFitterStepSpec,
  type RegressionValue,
  type ClusterCanvasStepSpec,
  type NeuralNetStepSpec,
  type HistogramBoxStepSpec,
  type ProbabilityTreeStepSpec,
  type TruthTableStepSpec,
  type SteppableExplanationStepSpec,
  type ScratchpadCanvasStepSpec,
  type WidgetEvaluationState,
} from './BrilliantWidgetEngines'

export type CatalogWidgetStepSpec =
  | FunctionCurveStepSpec
  | DerivativeTangentStepSpec
  | IntegralRiemannStepSpec
  | UnitCircleTrigStepSpec
  | PolarPlaneStepSpec
  | ComplexPlaneStepSpec
  | GeometryTransformStepSpec
  | AnalogCircuitStepSpec
  | MechanicsLabStepSpec
  | SpacetimeDiagramStepSpec
  | QuantumCircuitStepSpec
  | HashChainStepSpec
  | ShapeRearrangeStepSpec
  | PythonTracerStepSpec
  | PixelPusherStepSpec
  | RobotGridStepSpec
  | AlgorithmStepSpec
  | RegressionFitterStepSpec
  | ClusterCanvasStepSpec
  | NeuralNetStepSpec
  | HistogramBoxStepSpec
  | ProbabilityTreeStepSpec
  | TruthTableStepSpec
  | SteppableExplanationStepSpec
  | ScratchpadCanvasStepSpec

const CATALOG_KINDS = new Set<string>([
  'function_curve',
  'derivative_tangent',
  'integral_riemann',
  'unit_circle_trig',
  'polar_plane',
  'complex_plane',
  'geometry_transform',
  'analog_circuit',
  'mechanics_lab',
  'spacetime_diagram',
  'quantum_circuit',
  'hash_chain',
  'shape_rearrange',
  'python_tracer',
  'pixel_pusher',
  'robot_grid',
  'algorithm_step',
  'regression_fitter',
  'cluster_canvas',
  'neural_net',
  'histogram_box',
  'probability_tree',
  'truth_table',
  'steppable_explanation',
  'scratchpad_canvas',
])

export function isCatalogStep(step: { kind: string } | undefined): step is CatalogWidgetStepSpec {
  return Boolean(step && CATALOG_KINDS.has(step.kind))
}

export function getInitialCatalogValue(step: CatalogWidgetStepSpec): unknown {
  switch (step.kind) {
    case 'function_curve':
      return { a: step.initialA ?? 1, b: step.initialB ?? 0, c: step.initialC ?? 0 } satisfies FunctionCurveValue
    case 'derivative_tangent':
      return step.initialX ?? -2
    case 'integral_riemann':
      return step.initialRects ?? 2
    case 'unit_circle_trig':
      return step.initialDeg ?? 0
    case 'polar_plane':
      return { r: step.initialR ?? 2, deg: step.initialDeg ?? 0 } satisfies PolarPlaneValue
    case 'complex_plane':
      return { re: step.initialRe, im: step.initialIm } satisfies ComplexPlaneValue
    case 'geometry_transform':
      return step.initialPoints.map((p) => ({ ...p }))
    case 'analog_circuit':
      return Object.fromEntries(step.switches.map((s) => [s.id, s.initialClosed ?? false]))
    case 'mechanics_lab':
      return step.initialForce ?? 4
    case 'spacetime_diagram':
      return null
    case 'quantum_circuit':
      return Array.from({ length: step.slotCount ?? 2 }, () => 'I' as QuantumGate)
    case 'hash_chain':
      return 0
    case 'shape_rearrange':
      return { moved: false, optionId: null } satisfies ShapeRearrangeValue
    case 'python_tracer':
      return null
    case 'pixel_pusher':
      return 'original' as PixelFilterId
    case 'robot_grid':
      return [] as RobotDir[]
    case 'algorithm_step':
      return null
    case 'regression_fitter':
      return { slope: step.initialSlope ?? 0.4, intercept: step.initialIntercept ?? 3 } satisfies RegressionValue
    case 'cluster_canvas':
      return step.initialSplitX ?? 2
    case 'neural_net':
      return [...(step.initialWeights ?? [0, 0])] as [number, number]
    case 'histogram_box':
      return null
    case 'probability_tree':
      return null
    case 'truth_table':
      return step.rows.map(() => null)
    case 'steppable_explanation':
      return 0
    case 'scratchpad_canvas':
      return null
  }
}

export function canCheckCatalogStep(step: CatalogWidgetStepSpec, val: unknown): boolean {
  switch (step.kind) {
    case 'spacetime_diagram':
    case 'python_tracer':
    case 'algorithm_step':
    case 'histogram_box':
    case 'probability_tree':
    case 'scratchpad_canvas':
      return val !== null && val !== undefined
    case 'shape_rearrange':
      return Boolean((val as ShapeRearrangeValue | null)?.optionId)
    case 'robot_grid':
      return Array.isArray(val) && val.length > 0
    case 'truth_table':
      return Array.isArray(val) && val.length === step.rows.length && val.every((x) => x !== null)
    case 'steppable_explanation':
      return typeof val === 'number' && val >= step.frames.length - 1
    default:
      return true
  }
}

export function evaluateCatalogStep(step: CatalogWidgetStepSpec, val: unknown): boolean {
  switch (step.kind) {
    case 'function_curve': {
      const v = val as FunctionCurveValue
      return v.a === step.targetA && v.b === step.targetB && v.c === step.targetC
    }
    case 'derivative_tangent': {
      const tol = step.tolerance ?? 0.05
      return Math.abs(Number(val) - step.correctX) <= tol
    }
    case 'integral_riemann':
      return Number(val) >= step.targetRects
    case 'unit_circle_trig':
      return Number(val) === step.correctDeg
    case 'polar_plane': {
      const v = val as PolarPlaneValue
      return v.r === step.correctR && v.deg === step.correctDeg
    }
    case 'complex_plane': {
      const v = val as ComplexPlaneValue
      return v.re === step.correctRe && v.im === step.correctIm
    }
    case 'geometry_transform': {
      const pts = val as TransformPoint[]
      const norm = (arr: readonly TransformPoint[]) =>
        [...arr]
          .map((p) => `${p.x}:${p.y}`)
          .sort()
          .join('|')
      return norm(pts) === norm(step.targetPoints)
    }
    case 'analog_circuit': {
      const map = val as Record<string, boolean>
      return Object.entries(step.correctSwitches).every(([k, expected]) => Boolean(map[k]) === expected)
    }
    case 'mechanics_lab': {
      const net = Number(val) - step.opposingForce
      const acc = net / step.massKg
      return Math.abs(acc - step.targetAcceleration) < 0.05
    }
    case 'spacetime_diagram':
      return val === step.correctId
    case 'quantum_circuit':
      return simulateQubitProbOne(val as QuantumGate[]) === step.targetProbOne
    case 'hash_chain':
      return Number(val) === (step.blocks[step.editableBlockIndex]?.targetNonce ?? 4)
    case 'shape_rearrange':
      return (val as ShapeRearrangeValue).optionId === step.correctOptionId
    case 'python_tracer':
      return val === step.correctOptionId
    case 'pixel_pusher':
      return val === step.correctFilter
    case 'robot_grid':
      return simulateRobotPath(step, val as RobotDir[]).reached
    case 'algorithm_step':
      return Number(val) === step.correctIndex
    case 'regression_fitter':
      return computeRegressionMse(step.points, val as RegressionValue) <= step.maxMse
    case 'cluster_canvas': {
      const x = Number(val)
      return x >= step.correctMinX && x <= step.correctMaxX
    }
    case 'neural_net': {
      const { output } = evaluatePerceptron(step.inputs, val as [number, number], step.bias ?? 0)
      return output === step.targetOutput
    }
    case 'histogram_box':
      return Number(val) === step.correctBinIndex
    case 'probability_tree':
      return val === step.correctBranchId
    case 'truth_table': {
      const arr = val as (boolean | null)[]
      return step.rows.every((row, i) => arr[i] === row.expected)
    }
    case 'steppable_explanation':
      return Number(val) >= step.frames.length - 1
    case 'scratchpad_canvas':
      return val === step.correctOptionId
  }
}

export function CatalogStepRenderer({
  step,
  value,
  onChange,
  lang,
  checked,
}: {
  step: CatalogWidgetStepSpec
  value: unknown
  onChange: (next: unknown) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  return (
    <div className="w-full space-y-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {step.prompt[lang]}
      </h2>

      {step.kind === 'function_curve' && (
        <FunctionCurveWidget spec={step} value={value as FunctionCurveValue} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'derivative_tangent' && (
        <DerivativeTangentWidget spec={step} value={Number(value)} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'integral_riemann' && (
        <IntegralRiemannWidget spec={step} value={Number(value)} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'unit_circle_trig' && (
        <UnitCircleTrigWidget spec={step} value={Number(value)} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'polar_plane' && (
        <PolarPlaneWidget spec={step} value={value as PolarPlaneValue} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'complex_plane' && (
        <ComplexPlaneWidget spec={step} value={value as ComplexPlaneValue} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'geometry_transform' && (
        <GeometryTransformWidget spec={step} value={value as TransformPoint[]} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'analog_circuit' && (
        <AnalogCircuitWidget spec={step} value={value as Record<string, boolean>} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'mechanics_lab' && (
        <MechanicsLabWidget spec={step} value={Number(value)} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'spacetime_diagram' && (
        <SpacetimeDiagramWidget spec={step} value={(value as string | null) ?? null} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'quantum_circuit' && (
        <QuantumCircuitWidget spec={step} value={value as QuantumGate[]} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'hash_chain' && (
        <HashChainWidget spec={step} value={Number(value)} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'shape_rearrange' && (
        <ShapeRearrangeWidget spec={step} value={value as ShapeRearrangeValue} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'python_tracer' && (
        <PythonTracerWidget spec={step} value={(value as string | null) ?? null} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'pixel_pusher' && (
        <PixelPusherWidget spec={step} value={value as PixelFilterId} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'robot_grid' && (
        <RobotGridWidget spec={step} value={value as RobotDir[]} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'algorithm_step' && (
        <AlgorithmStepWidget spec={step} value={(value as number | null) ?? null} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'regression_fitter' && (
        <RegressionFitterWidget spec={step} value={value as RegressionValue} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'cluster_canvas' && (
        <ClusterCanvasWidget spec={step} value={Number(value)} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'neural_net' && (
        <NeuralNetWidget spec={step} value={value as [number, number]} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'histogram_box' && (
        <HistogramBoxWidget spec={step} value={(value as number | null) ?? null} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'probability_tree' && (
        <ProbabilityTreeWidget spec={step} value={(value as string | null) ?? null} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'truth_table' && (
        <TruthTableWidget spec={step} value={value as (boolean | null)[]} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'steppable_explanation' && (
        <SteppableExplanationWidget spec={step} value={Number(value)} onChange={onChange} lang={lang} checked={checked} />
      )}
      {step.kind === 'scratchpad_canvas' && (
        <ScratchpadCanvasWidget spec={step} value={(value as string | null) ?? null} onChange={onChange} lang={lang} checked={checked} />
      )}
    </div>
  )
}

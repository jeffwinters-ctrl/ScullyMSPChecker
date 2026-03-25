import { AssessmentProvider, useAssessment } from './context/AssessmentContext';
import Layout from './components/layout/Layout';
import ClientIntake from './components/phases/ClientIntake';
import AuditPhase from './components/phases/AuditPhase';
import ResultsScreen from './components/results/ResultsScreen';
import CustomizeStep from './components/proposal/CustomizeStep';
import Proposal from './components/proposal/Proposal';

function AppContent() {
  const { state } = useAssessment();

  if (state.showProposal) {
    return <Proposal />;
  }

  if (state.showCustomize) {
    return <CustomizeStep />;
  }

  if (state.showResults) {
    return <ResultsScreen />;
  }

  if (state.currentPhase === 0) {
    return <ClientIntake />;
  }

  return <AuditPhase phaseId={state.currentPhase} />;
}

export default function App() {
  return (
    <AssessmentProvider>
      <Layout>
        <AppContent />
      </Layout>
    </AssessmentProvider>
  );
}

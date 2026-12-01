import LoanEligibilityPage,{loanEligibilityMetadata} from '../../../../../components/pages/LoanEligibilityPage';

export const metadata=loanEligibilityMetadata('ja');

export default function JaPage(props){return <LoanEligibilityPage {...props} locale="ja"/>}

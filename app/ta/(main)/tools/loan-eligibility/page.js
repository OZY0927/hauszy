import LoanEligibilityPage,{loanEligibilityMetadata} from '../../../../../components/pages/LoanEligibilityPage';

export const metadata=loanEligibilityMetadata('ta');

export default function TaPage(props){return <LoanEligibilityPage {...props} locale="ta"/>}

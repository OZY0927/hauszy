import LoanEligibilityPage,{loanEligibilityMetadata} from '../../../../../components/pages/LoanEligibilityPage';

export const metadata=loanEligibilityMetadata('th');

export default function ThPage(props){return <LoanEligibilityPage {...props} locale="th"/>}

import LoanEligibilityPage,{loanEligibilityMetadata} from '../../../../../components/pages/LoanEligibilityPage';

export const metadata=loanEligibilityMetadata('ko');

export default function KoPage(props){return <LoanEligibilityPage {...props} locale="ko"/>}

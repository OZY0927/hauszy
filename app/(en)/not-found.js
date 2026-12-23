import NotFoundContent from '../../components/NotFoundContent';

export const metadata={
 title:'Page not found',
 description:'This address could not be found. Return to Hauszy or explore Penang projects.',
 robots:{index:false,follow:false},
};

// The visible text is chosen from the URL in a client component, so /zh/ or /ko/ addresses get a translated 404 page.
export default function NotFound() {
  return <NotFoundContent />;
}

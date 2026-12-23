import "virtual:styleframe.css";
import IAvatar from "../styled/IAvatar.uf.tsx";

/**
 * Initials in Chinese, Icelandic and Spanish, each given by the app, and an avatar in Arabic, right to
 * left, with its dot on the left and its status's word in Arabic.
 *
 * @category Components/Data Display/Avatar
 */
export default function AvatarLanguages() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:md">
			<IAvatar lang="zh-Hans" alt="王芳" initials="王芳" size="lg" />
			<IAvatar lang="is" alt="Guðrún Jónsdóttir" initials="G" size="lg" />
			<IAvatar lang="es" alt="María José Carreño Quiñones" initials="MC" size="lg" />
			<span dir="rtl" lang="ar">
				<IAvatar alt="ليلى حداد" initials="ل" status="away" statusLabel="بعيد" size="lg" />
			</span>
		</div>
	);
}

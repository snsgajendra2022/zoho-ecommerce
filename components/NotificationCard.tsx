import React from 'react';
import { Notification, NotificationType, NotificationPriority } from '@/types/notification';
// Simple date formatter function
const formatTimeAgo = (date: string) => {
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);
  
  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  return past.toLocaleDateString();
};
import { 
  FaShoppingCart, 
  FaCreditCard, 
  FaTag, 
  FaExclamationTriangle,
  FaCheck,
  FaTrash,
  FaCircle 
} from 'react-icons/fa';

interface NotificationCardProps {
  notification: Notification;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
}

const getTypeIcon = (type: NotificationType) => {
  switch (type) {
    case NotificationType.ORDER_UPDATE:
      return <FaShoppingCart className="text-[#171717]" />;
    case NotificationType.PAYMENT_STATUS:
      return <FaCreditCard className="text-[#171717]" />;
    case NotificationType.PROMOTION:
      return <FaTag className="text-[#171717]" />;
    case NotificationType.SYSTEM_ALERT:
      return <FaExclamationTriangle className="text-[#171717]" />;
    default:
      return <FaCircle className="text-[#737373]" />;
  }
};

const getTypeColor = (type: NotificationType) => {
  return 'bg-[#F5F5F5] text-[#171717] border border-[#E5E5E5]';
};

const getPriorityBadge = (priority: NotificationPriority) => {
  const priorityStyles = {
    [NotificationPriority.LOW]: 'bg-[#F5F5F5] text-[#737373] border-[#E5E5E5]',
    [NotificationPriority.NORMAL]: 'bg-[#F5F5F5] text-[#171717] border-[#E5E5E5]',
    [NotificationPriority.HIGH]: 'bg-[#171717] text-white border-[#171717]',
    [NotificationPriority.URGENT]: 'bg-[#171717] text-white border-[#171717]'
  };

  const priorityLabels = {
    [NotificationPriority.LOW]: 'Low',
    [NotificationPriority.NORMAL]: 'Normal',
    [NotificationPriority.HIGH]: 'High',
    [NotificationPriority.URGENT]: 'Urgent'
  };

  return (
    <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-md border ${priorityStyles[priority]}`}>
      {priorityLabels[priority]}
    </span>
  );
};

const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  isSelected,
  onToggleSelect,
  onMarkAsRead,
  onDelete
}) => {
    const timeAgo = formatTimeAgo(notification.createdAt);

  return (
    <div className={`
      border rounded-2xl p-4 transition-all duration-200 shadow-2xs
      ${notification.isRead ? 'bg-white border-[#E5E5E5]' : 'bg-[#FAFAFA] border-[#E5E5E5]'}
      ${isSelected ? 'ring-2 ring-[#171717] border-[#171717]' : ''}
    `}>
      <div className="flex items-start space-x-3">
        {/* Selection Checkbox */}
        <div className="flex items-center pt-1">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggleSelect(notification.id)}
            className="w-4 h-4 text-[#171717] bg-white border-[#D4D4D4] rounded focus:ring-[#171717] accent-[#171717] cursor-pointer"
            aria-label={`Select notification: ${notification.title}`}
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center space-x-2 flex-1">
              <div className="flex-shrink-0">
                {getTypeIcon(notification.type)}
              </div>
              <h3 className={`text-sm truncate ${
                notification.isRead ? 'text-[#737373]' : 'text-[#171717] font-bold'
              }`}>
                {notification.title}
              </h3>
              {!notification.isRead && (
                <div className="w-2 h-2 bg-[#171717] rounded-full flex-shrink-0" aria-label="Unread notification" />
              )}
            </div>

            {/* Priority Badge */}
            <div className="flex-shrink-0 ml-2">
              {getPriorityBadge(notification.priority)}
            </div>
          </div>

          {/* Message */}
          <p className="text-xs text-[#737373] mb-3 line-clamp-2 leading-relaxed">
            {notification.message}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {/* Type Badge */}
              <span className={`px-2 py-0.5 text-[10px] font-bold rounded-lg capitalize ${getTypeColor(notification.type)}`}>
                {notification.type.replace('_', ' ').toLowerCase()}
              </span>
              
              {/* Timestamp */}
              <span className="text-[11px] text-[#A3A3A3]" title={new Date(notification.createdAt).toLocaleString()}>
                {timeAgo}
              </span>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2">
              {!notification.isRead && (
                <button
                  onClick={() => onMarkAsRead(notification.id)}
                  className="inline-flex items-center h-7 px-2.5 text-xs font-bold text-[#171717] bg-white border border-[#E5E5E5] hover:bg-[#F5F5F5] rounded-xl transition-all shadow-2xs"
                  aria-label="Mark as read"
                >
                  <FaCheck className="w-2.5 h-2.5 mr-1" />
                  Mark Read
                </button>
              )}
              
              <button
                onClick={() => onDelete(notification.id)}
                className="inline-flex items-center h-7 px-2.5 text-xs font-bold text-red-600 bg-white border border-[#E5E5E5] hover:bg-red-50 rounded-xl transition-all shadow-2xs"
                aria-label="Delete notification"
              >
                <FaTrash className="w-2.5 h-2.5 mr-1" />
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationCard;